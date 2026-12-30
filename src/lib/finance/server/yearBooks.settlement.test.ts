import { describe, expect } from "vitest";

import { toDay } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import { actor, buildIncomeInput, payShare, putOnTour } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";

import { addEntry } from "./ledger.service";
import { settle } from "./settle.service";
import { getYearBooks } from "./yearBooks.service";

describe("year books settlement state", () => {
  test("holds a gig's status and last day", async ({ db, insertGig }) => {
    const festival = await insertGig({ date: "2026-07-10", status: "confirmed" });
    await transaction(db, (tx) =>
      tx.orm.Gig.where({ id: festival.id }).updateFirst({ openUntil: toDay("2026-07-12") }),
    );

    const [gig] = (await getYearBooks(db, 2026)).gigs;

    expect(gig).toMatchObject({ status: "confirmed", lastDay: "2026-07-12", settled: false });
    expect(gig?.payout).toStrictEqual({ paid: 0, total: 0 });
  });

  test("marks a settled gig and counts its paid shares", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig({ date: "2026-05-01", status: "confirmed" });
    const [lena, jonas] = [await insertUser(), await insertUser()];
    await addEntry(db, root, { gigId: gig.id, actor: actor(lena.id) }, buildIncomeInput(400));
    const played = [{ gigId: gig.id, userIds: [lena.id, jonas.id] }];
    await settle(db, { gigId: gig.id }, { by: lena.id, played });
    await payShare(db, lena.id);

    const [books] = (await getYearBooks(db, 2026)).gigs;

    expect(books).toMatchObject({ settled: true, payout: { paid: 1, total: 2 } });
  });

  test("marks a settled tour with its payouts on its gigs", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gigs = [
      await insertGig({ date: "2026-09-26", status: "confirmed" }),
      await insertGig({ date: "2026-09-27", status: "confirmed" }),
    ];
    const tourId = await putOnTour(db, gigs);
    const member = await insertUser();
    const income = { ...buildIncomeInput(300), date: "2026-09-27" };
    await addEntry(db, root, { tourId, actor: actor(member.id) }, income);
    const played = gigs.map((gig) => ({ gigId: gig.id, userIds: [member.id] }));
    await settle(db, { tourId }, { by: member.id, played });

    const books = await getYearBooks(db, 2026);

    expect(books.gigs.map((gig) => gig.tour)).toMatchObject([
      { id: tourId, settled: true, payout: { paid: 0, total: 1 } },
      { id: tourId, settled: true, payout: { paid: 0, total: 1 } },
    ]);
    expect(books.tourEntries.map((entry) => entry.tour.settled)).toStrictEqual([true]);
  });

  test("gives a tour the last day of its confirmed gigs in any year", async ({ db, insertGig }) => {
    const december = await insertGig({ date: "2026-12-28", status: "confirmed" });
    const january = await insertGig({ date: "2027-01-02", status: "confirmed" });
    await putOnTour(db, [december, january]);

    const [gig] = (await getYearBooks(db, 2026)).gigs;

    expect(gig?.tour?.lastDay).toBe("2027-01-02");
  });
});
