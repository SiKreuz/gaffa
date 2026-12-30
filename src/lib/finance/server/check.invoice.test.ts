import { assert, describe, expect } from "vitest";

import type { InvoiceId, UserId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { buildInvoiceInput, settleGig } from "#lib/server/invoiceTesting.js";
import { test } from "#lib/server/testing.js";
import { createCrewWithoutAccount } from "#lib/server/userTesting.js";
import { mergeIntoAccount } from "#lib/user/server/merge.service.js";

import { setChecks } from "./check.service";
import { uploadInvoice } from "./invoice.service";
import { listInvoices, listMyShares } from "./invoiceList.service";
import { getSettlement, reopen } from "./settle.service";

async function invoiced(db: Db, root: string, userId: UserId) {
  await uploadInvoice(db, root, {
    input: buildInvoiceInput(await listMyShares(db, userId)),
    actor: { id: userId, finance: true },
  });
  const [invoice] = await listInvoices(db, { userId });
  assert(invoice);
  return invoice;
}

const tick = (id: InvoiceId, check: "filed" | "booked" | "settled", on: boolean) => ({
  items: [{ kind: "invoice" as const, id }],
  check,
  on,
});

describe("checks on invoices", () => {
  test("pays the invoice's shares when it is settled and clears them when unticked", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const [lena, treasurer] = [await insertUser(), await insertUser()];
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    const invoice = await invoiced(db, root, lena.id);

    await setChecks(db, tick(invoice.id, "settled", true), treasurer.id);
    const paid = await getSettlement(db, { gigId: gig.id });
    await setChecks(db, tick(invoice.id, "settled", false), treasurer.id);
    const unpaid = await getSettlement(db, { gigId: gig.id });

    expect(paid?.shares.every((share) => share.paidAt !== null)).toBe(true);
    expect(unpaid?.shares.every((share) => share.paidAt === null)).toBe(true);
  });

  test("keeps who paid an invoice and when if it is ticked again", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const [lena, treasurer, other] = [await insertUser(), await insertUser(), await insertUser()];
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    const { id } = await invoiced(db, root, lena.id);
    await setChecks(db, tick(id, "settled", true), treasurer.id);
    const paidAt = Temporal.Instant.from("2026-01-05T10:00:00Z");
    await transaction(db, async (tx) => {
      await tx.orm.Invoice.where({ id }).updateFirst({ settledAt: paidAt });
      await tx.orm.Share.where({ invoiceId: id }).updateAll({ paidAt });
    });

    await setChecks(db, tick(id, "settled", true), other.id);
    const invoice = await db.orm.Invoice.where({ id }).select("settledAt", "settledById").first();
    const share = await db.orm.Share.where({ invoiceId: id }).select("paidAt", "paidById").first();

    expect(invoice).toStrictEqual({ settledAt: paidAt, settledById: treasurer.id });
    expect(share).toStrictEqual({ paidAt, paidById: treasurer.id });
  });

  test("stamps filed and booked without paying", async ({ db, root, insertGig, insertUser }) => {
    const lena = await insertUser();
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    const invoice = await invoiced(db, root, lena.id);

    await setChecks(db, tick(invoice.id, "filed", true), lena.id);
    await setChecks(db, tick(invoice.id, "booked", true), lena.id);
    const [checked] = await listInvoices(db, { userId: lena.id });
    const [share] = await listMyShares(db, lena.id);

    expect([
      checked?.filedAt !== null,
      checked?.bookedAt !== null,
      checked?.settledAt,
    ]).toStrictEqual([true, true, null]);
    expect(share?.paidAt).toBeNull();
  });

  test("shows a finished invoice of last year among the done ones of the year it was ticked", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const lena = await insertUser();
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    const invoice = await invoiced(db, root, lena.id);
    const lastYear = Temporal.Instant.from("2025-12-20T10:00:00Z");
    const ticked = Temporal.Instant.from("2026-01-05T10:00:00Z");
    await transaction(db, (tx) =>
      tx.orm.Invoice.where({ id: invoice.id }).updateFirst({
        createdAt: lastYear,
        filedAt: ticked,
        bookedAt: ticked,
        settledAt: ticked,
      }),
    );

    const [open, done] = [
      await listInvoices(db, { done: false }),
      await listInvoices(db, { done: true, year: 2026 }),
    ];

    expect([open.length, done.map((found) => found.id)]).toStrictEqual([0, [invoice.id]]);
  });

  test("refuses to reopen a settlement whose share is on an invoice", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const lena = await insertUser();
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    await invoiced(db, root, lena.id);

    const outcome = await reopen(db, { gigId: gig.id });

    expect(outcome).toBe("shareInvoiced");
  });

  test("points to the invoice when the share was paid through it", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const [lena, treasurer] = [await insertUser(), await insertUser()];
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    const invoice = await invoiced(db, root, lena.id);
    await setChecks(db, tick(invoice.id, "settled", true), treasurer.id);

    const outcome = await reopen(db, { gigId: gig.id });

    expect(outcome).toBe("shareInvoiced");
  });

  test("hands the invoices of a sound engineer over to the account", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const engineerId = await createCrewWithoutAccount(db);
    await settleGig(db, root, gig.id, [engineerId]);
    const invoice = await invoiced(db, root, engineerId);
    const account = await insertUser();

    await mergeIntoAccount(db, { engineerId, accountId: account.id });
    const moved = await listInvoices(db, { userId: account.id });

    expect(moved.map((found) => found.id)).toStrictEqual([invoice.id]);
  });

  test("hands over the checks an engineer ticked on an invoice", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const lena = await insertUser();
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    const invoice = await invoiced(db, root, lena.id);
    const engineerId = await createCrewWithoutAccount(db);
    for (const check of ["filed", "booked", "settled"] as const) {
      await setChecks(db, tick(invoice.id, check, true), engineerId);
    }
    const account = await insertUser();

    await mergeIntoAccount(db, { engineerId, accountId: account.id });
    const row = await db.orm.Invoice.where({ id: invoice.id })
      .select("filedById", "bookedById", "settledById", "createdById")
      .first();
    const share = await db.orm.Share.where({ invoiceId: invoice.id }).select("paidById").first();

    expect(row).toStrictEqual({
      filedById: account.id,
      bookedById: account.id,
      settledById: account.id,
      createdById: lena.id,
    });
    expect(share?.paidById).toBe(account.id);
  });

  test("unticking one invoice clears only its own shares", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const [lena, jonas] = [await insertUser(), await insertUser()];
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id, jonas.id]);
    const hers = await invoiced(db, root, lena.id);
    const his = await invoiced(db, root, jonas.id);
    await setChecks(db, tick(hers.id, "settled", true), lena.id);
    await setChecks(db, tick(his.id, "settled", true), lena.id);

    await setChecks(db, tick(hers.id, "settled", false), lena.id);
    const [herShare] = await listMyShares(db, lena.id);
    const [hisShare] = await listMyShares(db, jonas.id);

    expect([herShare?.paidAt, hisShare?.paidAt === null]).toStrictEqual([null, false]);
  });
});
