import { assert, describe, expect } from "vitest";

import { now } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import { buildInvoiceInput, invoiceFilesIn, settleGig } from "#lib/server/invoiceTesting.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { uploadInvoice, withdrawInvoice } from "./invoice.service";
import { listInvoices, listMyShares } from "./invoiceList.service";

describe("invoice withdraw", () => {
  test("frees the shares and removes the file while nothing is checked", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const lena = await insertUser();
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    const me = { id: lena.id, finance: false };
    const input = buildInvoiceInput(await listMyShares(db, lena.id));
    await uploadInvoice(db, root, { input, actor: me });
    const [invoice] = await listInvoices(db, { userId: lena.id });
    assert(invoice);

    const outcome = await withdrawInvoice(db, root, { id: invoice.id, actor: me });
    const shares = await listMyShares(db, lena.id);

    expect(outcome).toBe("withdrawn");
    expect(shares.map((share) => share.invoiceId)).toStrictEqual([null]);
    expect(await invoiceFilesIn(root)).toStrictEqual([]);
  });

  test("lets finance withdraw someone else's invoice", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const [lena, treasurer] = [await insertUser(), await insertUser()];
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    await uploadInvoice(db, root, {
      input: buildInvoiceInput(await listMyShares(db, lena.id)),
      actor: { id: lena.id, finance: false },
    });
    const [invoice] = await listInvoices(db, { userId: lena.id });
    assert(invoice);

    await withdrawInvoice(db, root, {
      id: invoice.id,
      actor: { id: treasurer.id, finance: true },
    });
    const shares = await listMyShares(db, lena.id);

    expect(await listInvoices(db, { userId: lena.id })).toStrictEqual([]);
    expect(shares.map((share) => share.invoiceId)).toStrictEqual([null]);
    expect(await invoiceFilesIn(root)).toStrictEqual([]);
  });

  test("refuses to withdraw a checked invoice and leaves a foreign one alone", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const [lena, jonas] = [await insertUser(), await insertUser()];
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    const me = { id: lena.id, finance: false };
    await uploadInvoice(db, root, {
      input: buildInvoiceInput(await listMyShares(db, lena.id)),
      actor: me,
    });
    const [invoice] = await listInvoices(db, { userId: lena.id });
    assert(invoice);

    const foreign = await withdrawInvoice(db, root, {
      id: invoice.id,
      actor: { id: jonas.id, finance: false },
    });
    await transaction(db, (tx) =>
      tx.orm.Invoice.where({ id: invoice.id }).updateFirst({ filedAt: now() }),
    );
    const checked = await withdrawInvoice(db, root, { id: invoice.id, actor: me });

    const kept = await listInvoices(db, { userId: lena.id });

    expect([foreign, checked]).toStrictEqual(["withdrawn", "checked"]);
    expect(kept.map((found) => found.id)).toStrictEqual([invoice.id]);
  });

  test("answers a foreign invoice like an unknown one", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const [lena, jonas] = [await insertUser(), await insertUser()];
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    await uploadInvoice(db, root, {
      input: buildInvoiceInput(await listMyShares(db, lena.id)),
      actor: { id: lena.id, finance: false },
    });
    const [invoice] = await listInvoices(db, { userId: lena.id });
    assert(invoice);
    const actor = { id: jonas.id, finance: false };

    const [foreign, unknown] = [
      await withdrawInvoice(db, root, { id: invoice.id, actor }),
      await withdrawInvoice(db, root, { id: fakeId("invoice"), actor }),
    ];

    expect(foreign).toBe(unknown);
  });
});
