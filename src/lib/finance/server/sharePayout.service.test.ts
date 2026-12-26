import { assert, describe, expect } from "vitest";

import type { Db } from "#lib/server/db.js";
import { payShare, putOnTour } from "#lib/server/financeTesting.js";
import { buildInvoiceInput, settleGig } from "#lib/server/invoiceTesting.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { setChecks } from "./check.service";
import { uploadInvoice } from "./invoice.service";
import { listInvoices, listMyShares } from "./invoiceList.service";
import { getSettlement, reopen, settle } from "./settle.service";
import type { SettleScope } from "./settle.service";
import { takeBackPayout } from "./sharePayout.service";

async function firstShare(db: Db, scope: SettleScope) {
  const settlement = await getSettlement(db, scope);
  assert(settlement);
  const [share] = settlement.shares;
  assert(share);
  return share;
}

describe("taking back a payout", () => {
  test("opens a share paid without an invoice again, so the gig can be reopened", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const lena = await insertUser();
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    await payShare(db, lena.id);
    const share = await firstShare(db, { gigId: gig.id });

    const outcome = await takeBackPayout(db, { gigId: gig.id }, share.id);
    const taken = await firstShare(db, { gigId: gig.id });
    const reopened = await reopen(db, { gigId: gig.id });

    expect(outcome).toBe("takenBack");
    expect(taken.paidAt).toBeNull();
    expect(reopened).toBe("reopened");
  });

  test("refuses a share paid through an invoice", async ({ db, root, insertGig, insertUser }) => {
    const [lena, treasurer] = [await insertUser(), await insertUser()];
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    await uploadInvoice(db, root, {
      input: buildInvoiceInput(await listMyShares(db, lena.id)),
      actor: { id: lena.id, finance: false },
    });
    const [invoice] = await listInvoices(db, { userId: lena.id });
    assert(invoice);
    await setChecks(
      db,
      { items: [{ kind: "invoice", id: invoice.id }], check: "settled", on: true },
      treasurer.id,
    );
    const share = await firstShare(db, { gigId: gig.id });

    const outcome = await takeBackPayout(db, { gigId: gig.id }, share.id);
    const kept = await firstShare(db, { gigId: gig.id });

    expect(outcome).toBe("shareOnInvoice");
    expect(kept.paidAt).not.toBeNull();
  });

  test("takes back a payout on a tour", async ({ db, insertGig, insertUser }) => {
    const lena = await insertUser();
    const gig = await insertGig({ status: "confirmed" });
    const tourId = await putOnTour(db, [gig]);
    await settle(db, { tourId }, { by: lena.id, played: [{ gigId: gig.id, userIds: [lena.id] }] });
    await payShare(db, lena.id);
    const share = await firstShare(db, { tourId });

    const outcome = await takeBackPayout(db, { tourId }, share.id);

    expect(outcome).toBe("takenBack");
  });

  test("finds no share of another gig", async ({ db, root, insertGig, insertUser }) => {
    const lena = await insertUser();
    const [gig, other] = [await insertGig(), await insertGig()];
    await settleGig(db, root, gig.id, [lena.id]);
    const share = await firstShare(db, { gigId: gig.id });

    const [elsewhere, unknown] = [
      await takeBackPayout(db, { gigId: other.id }, share.id),
      await takeBackPayout(db, { gigId: gig.id }, fakeId("share")),
    ];

    expect([elsewhere, unknown]).toStrictEqual(["notFound", "notFound"]);
  });
});
