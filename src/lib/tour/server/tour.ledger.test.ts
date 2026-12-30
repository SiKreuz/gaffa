import { describe, expect } from "vitest";

import { addEntry } from "#lib/finance/server/ledger.service.js";
import { listGigEntries } from "#lib/finance/server/ledgerList.service.js";
import { actor, buildExpenseInput, putOnTour } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";

import { getTour } from "./tour.service";
import { deleteTour } from "./tourDelete.service";

describe("tour with ledger entries", () => {
  test("refuses to delete a tour with entries of its own", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const tourId = await putOnTour(db, [await insertGig()]);
    const { id: userId } = await insertUser();
    await addEntry(db, root, { tourId, actor: actor(userId) }, buildExpenseInput());

    const outcome = await deleteTour(db, tourId);
    const tour = await getTour(db, tourId);

    expect(outcome).toBe("hasEntries");
    expect(tour?.id).toBe(tourId);
  });

  test("deletes a tour whose gigs have entries, keeping the gigs and their entries", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const tourId = await putOnTour(db, [gig]);
    const { id: userId } = await insertUser();
    await addEntry(db, root, { gigId: gig.id, actor: actor(userId) }, buildExpenseInput());
    const before = await listGigEntries(db, gig.id);

    const outcome = await deleteTour(db, tourId);

    expect(outcome).toBe("deleted");
    expect(await getTour(db, tourId)).toBeUndefined();
    expect(before).toHaveLength(1);
    expect(await listGigEntries(db, gig.id)).toStrictEqual(before);
  });
});
