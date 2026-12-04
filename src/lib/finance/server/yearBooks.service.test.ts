import { describe, expect } from "vitest";

import { updateDeal } from "#lib/deal/server/deal.service.js";
import { toDay } from "#lib/server/clock.js";
import {
  actor,
  buildExpenseInput,
  buildLedgerEntryInput,
  putOnTour,
} from "#lib/server/financeTesting.js";
import { buildDealInput, test } from "#lib/server/testing.js";

import { addEntry } from "./ledger.service";
import { getYearBooks, getYearView, listFinanceYears } from "./yearBooks.service";

describe("year books", () => {
  test("holds the year's counted gigs with their entries and estimate", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const booked = await insertGig({ date: "2026-11-14", status: "confirmed" });
    const planned = await insertGig({ date: "2026-12-12", status: "confirmed" });
    await insertGig({ date: "2026-06-01", status: "requested" });
    await insertGig({ date: "2026-06-02", status: "cancelled" });
    await updateDeal(db, planned.id, buildDealInput({ dealType: "fixedFee", fee: 500 }));
    const editor = actor((await insertUser()).id);
    const fee = buildLedgerEntryInput({ direction: "income", category: "fee", amount: 1035 });
    await addEntry(db, root, { gigId: booked.id, actor: editor }, fee);

    const books = await getYearBooks(db, 2026);

    expect(books.gigs.map((gig) => gig.id)).toStrictEqual([booked.id, planned.id]);
    expect(books.gigs[0]?.entries.map((entry) => entry.amount)).toStrictEqual([1035]);
    expect(books.gigs[1]?.expected.income).toBe(500);
  });

  test("counts a cancelled gig that has entries", async ({ db, root, insertGig, insertUser }) => {
    const refunded = await insertGig({ date: "2026-03-01", status: "cancelled" });
    const editor = actor((await insertUser()).id);
    await addEntry(db, root, { gigId: refunded.id, actor: editor }, buildExpenseInput());

    const books = await getYearBooks(db, 2026);

    expect(books.gigs.map((gig) => gig.id)).toStrictEqual([refunded.id]);
  });

  test("assigns gig entries by the gig's date and tour and band entries by their own", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const newYearsEve = await insertGig({ date: "2025-12-31", status: "confirmed" });
    const january = await insertGig({ date: "2026-01-02", status: "confirmed" });
    const tourId = await putOnTour(db, [newYearsEve, january]);
    const editor = actor((await insertUser()).id);
    const late = buildLedgerEntryInput({ direction: "income", date: "2026-01-10" });
    await addEntry(db, root, { gigId: newYearsEve.id, actor: editor }, late);
    await addEntry(db, root, { tourId, actor: editor }, buildExpenseInput({ date: "2025-12-20" }));
    await addEntry(db, root, { actor: editor }, buildExpenseInput({ date: "2026-01-05" }));

    const [lastYear, thisYear] = [await getYearBooks(db, 2025), await getYearBooks(db, 2026)];

    expect(lastYear.gigs.map((gig) => [gig.id, gig.entries.length])).toStrictEqual([
      [newYearsEve.id, 1],
    ]);
    expect(lastYear.tourEntries.map((entry) => entry.tour.id)).toStrictEqual([tourId]);
    expect(lastYear.bandEntries).toStrictEqual([]);
    expect(thisYear.gigs.map((gig) => [gig.id, gig.tour?.id])).toStrictEqual([
      [january.id, tourId],
    ]);
    expect(thisYear.tourEntries).toStrictEqual([]);
    expect(thisYear.bandEntries.map((entry) => entry.date)).toStrictEqual(["2026-01-05"]);
  });

  test("marks a tour whose travel is booked in any year", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const newYearsEve = await insertGig({ date: "2025-12-31", status: "confirmed" });
    const january = await insertGig({ date: "2026-01-02", status: "confirmed" });
    await putOnTour(db, [newYearsEve, january]);
    const later = await insertGig({ date: "2026-03-01", status: "confirmed" });
    const spring = await insertGig({ date: "2026-03-02", status: "confirmed" });
    const springTour = await putOnTour(db, [later, spring]);
    const editor = actor((await insertUser()).id);
    const fuel = buildExpenseInput({ date: "2025-12-31" });
    await addEntry(db, root, { gigId: newYearsEve.id, actor: editor }, fuel);
    const parking = buildExpenseInput({ category: "other", date: "2026-03-01" });
    await addEntry(db, root, { tourId: springTour, actor: editor }, parking);

    const books = await getYearBooks(db, 2026);

    expect(books.gigs.map((gig) => [gig.id, gig.tour?.travelBooked])).toStrictEqual([
      [january.id, true],
      [later.id, false],
      [spring.id, false],
    ]);
  });

  test("marks a tour whose travel is booked on the tour itself", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig({ date: "2026-05-01", status: "confirmed" });
    const tourId = await putOnTour(db, [gig]);
    const editor = actor((await insertUser()).id);
    await addEntry(db, root, { tourId, actor: editor }, buildExpenseInput({ date: "2026-04-30" }));

    const books = await getYearBooks(db, 2026);

    expect(books.gigs[0]?.tour?.travelBooked).toBe(true);
  });

  test("returns an empty year without gigs or entries", async ({ db }) => {
    const books = await getYearBooks(db, 1999);

    expect(books).toStrictEqual({ year: 1999, gigs: [], tourEntries: [], bandEntries: [] });
  });

  test("lists the years that have counted gigs or entries", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    await insertGig({ date: "2024-05-01", status: "confirmed" });
    await insertGig({ date: "2023-05-01", status: "requested" });
    const editor = actor((await insertUser()).id);
    await addEntry(db, root, { actor: editor }, buildExpenseInput({ date: "2026-02-01" }));

    const years = await listFinanceYears(db);

    expect(years).toStrictEqual([2024, 2026]);
  });

  test("steps to the neighbouring years with books, this year included", async ({
    db,
    insertGig,
  }) => {
    await insertGig({ date: "2022-05-01", status: "confirmed" });

    const view = await getYearView(db, 2024, toDay("2026-11-29"));

    expect(view).toMatchObject({ books: { year: 2024 }, previous: 2022, next: 2026 });
  });
});
