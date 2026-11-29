import { describe, expect } from "vitest";

import { updateDeal } from "#lib/deal/server/deal.service.js";
import { updateLineup } from "#lib/gig/server/lineup.service.js";
import { buildSupportActInput, insertAct } from "#lib/server/actTesting.js";
import {
  actor,
  buildExpenseInput,
  buildLedgerEntryInput,
  putOnTour,
} from "#lib/server/financeTesting.js";
import { buildDealInput, test } from "#lib/server/testing.js";

import { addEntry } from "./ledger.service";
import { getTourBooks } from "./tourBooks.service";

describe("tour books", () => {
  test("leaves out a pending gig unless it has entries", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const [offer, booked] = [await insertGig(), await insertGig()];
    const tourId = await putOnTour(db, [offer, booked]);
    const editor = actor((await insertUser()).id);
    await addEntry(db, root, { gigId: booked.id, actor: editor }, buildExpenseInput());

    const books = await getTourBooks(db, tourId);

    expect(books.gigs.map((gig) => gig.id)).toStrictEqual([booked.id]);
  });

  test("lists the tour's gigs by date with their estimate and entries, and its own entries", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const later = await insertGig({ date: "2026-10-04", status: "confirmed" });
    const earlier = await insertGig({ date: "2026-10-02", status: "confirmed" });
    const tourId = await putOnTour(db, [later, earlier]);
    await updateDeal(db, earlier.id, buildDealInput({ dealType: "fixedFee", fee: 800 }));
    const editor = actor((await insertUser()).id);
    const fee = buildLedgerEntryInput({ direction: "income", category: "fee", amount: 780 });
    await addEntry(db, root, { gigId: earlier.id, actor: editor }, fee);
    await addEntry(db, root, { tourId, actor: editor }, buildExpenseInput({ amount: 270 }));

    const books = await getTourBooks(db, tourId);

    expect(books.gigs.map((gig) => gig.id)).toStrictEqual([earlier.id, later.id]);
    expect(books.gigs[0]?.expected.income).toBe(800);
    expect(books.gigs[0]?.booked).toStrictEqual([
      { direction: "income", category: "fee", amount: 780 },
    ]);
    expect(books.gigs[1]?.booked).toStrictEqual([]);
    expect(books.entries.map((entry) => entry.amount)).toStrictEqual([270]);
  });

  test("plans each gig's support fees", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "confirmed" });
    const tourId = await putOnTour(db, [gig]);
    const act = await insertAct(db);
    await updateLineup(db, gig.id, [buildSupportActInput({ actId: act.id, fee: 120 })]);

    const books = await getTourBooks(db, tourId);

    expect(books.gigs[0]?.expected.support).toBe(120);
  });

  test("leaves out a cancelled gig unless it has entries", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const [quiet, refunded] = [
      await insertGig({ status: "cancelled" }),
      await insertGig({ status: "cancelled" }),
    ];
    const tourId = await putOnTour(db, [quiet, refunded]);
    const editor = actor((await insertUser()).id);
    await addEntry(db, root, { gigId: refunded.id, actor: editor }, buildExpenseInput());

    const books = await getTourBooks(db, tourId);

    expect(books.gigs.map((gig) => gig.id)).toStrictEqual([refunded.id]);
    expect(books.gigs[0]?.confirmed).toBe(false);
  });
});
