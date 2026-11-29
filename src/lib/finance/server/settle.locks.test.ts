import { assert, describe, expect } from "vitest";

import { updateBasics } from "#lib/gig/server/gig.service.js";
import { deleteGig } from "#lib/gig/server/gigDelete.service.js";
import { actor, buildExpenseInput, putOnTour } from "#lib/server/financeTesting.js";
import { buildGigBasicsInput, test } from "#lib/server/testing.js";
import { deleteTour } from "#lib/tour/server/tourDelete.service.js";

import { addEntry, deleteEntry, updateEntry } from "./ledger.service";
import { listGigEntries } from "./ledgerList.service";
import { settle } from "./settle.service";

describe("a settled gig", () => {
  test("refuses new entries", async ({ db, root, insertGig, insertUser }) => {
    const gig = await insertGig();
    const editor = actor((await insertUser()).id);
    await settle(db, { gigId: gig.id }, { by: editor.id, played: [] });

    const outcome = await addEntry(db, root, { gigId: gig.id, actor: editor }, buildExpenseInput());

    expect(outcome).toBe("booksLocked");
  });

  test("refuses to change or delete an entry", async ({ db, root, insertGig, insertUser }) => {
    const gig = await insertGig();
    const editor = actor((await insertUser()).id);
    await addEntry(db, root, { gigId: gig.id, actor: editor }, buildExpenseInput());
    const [entry] = await listGigEntries(db, gig.id);
    await settle(db, { gigId: gig.id }, { by: editor.id, played: [] });
    assert(entry);
    const target = { gigId: gig.id, id: entry.id, actor: editor };

    const updated = await updateEntry(db, root, target, buildExpenseInput());
    const deleted = await deleteEntry(db, root, target);

    expect([updated, deleted]).toStrictEqual(["booksLocked", "booksLocked"]);
  });

  test("refuses to be deleted", async ({ db, root, insertGig, insertUser }) => {
    const gig = await insertGig();
    const editor = actor((await insertUser()).id);
    await settle(db, { gigId: gig.id }, { by: editor.id, played: [] });

    const outcome = await deleteGig(db, root, gig.id);

    expect(outcome).toBe("hasEntries");
  });

  test("refuses to join a tour", async ({ db, insertGig, insertUser }) => {
    const [gig, other] = [await insertGig(), await insertGig()];
    const tourId = await putOnTour(db, [other]);
    const editor = actor((await insertUser()).id);
    await settle(db, { gigId: gig.id }, { by: editor.id, played: [] });

    const outcome = await updateBasics(db, gig.id, buildGigBasicsInput({ ...gig, tourId }));

    expect(outcome).toBe("booksLocked");
  });
});

describe("a settled tour", () => {
  test("refuses entries on the tour and on its gigs", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const tourId = await putOnTour(db, [gig]);
    const editor = actor((await insertUser()).id);
    await settle(db, { tourId }, { by: editor.id, played: [] });

    const onTour = await addEntry(db, root, { tourId, actor: editor }, buildExpenseInput());
    const onGig = await addEntry(db, root, { gigId: gig.id, actor: editor }, buildExpenseInput());

    expect([onTour, onGig]).toStrictEqual(["booksLocked", "booksLocked"]);
  });

  test("refuses to lose or gain a gig", async ({ db, insertGig, insertUser }) => {
    const [stop, newcomer] = [await insertGig(), await insertGig()];
    const tourId = await putOnTour(db, [stop]);
    const editor = actor((await insertUser()).id);
    await settle(db, { tourId }, { by: editor.id, played: [] });

    const left = await updateBasics(db, stop.id, buildGigBasicsInput({ ...stop, tourId: null }));
    const joined = await updateBasics(
      db,
      newcomer.id,
      buildGigBasicsInput({ ...newcomer, tourId }),
    );

    expect([left, joined]).toStrictEqual(["booksLocked", "booksLocked"]);
  });

  test("refuses to be deleted", async ({ db, insertGig, insertUser }) => {
    const tourId = await putOnTour(db, [await insertGig()]);
    const editor = actor((await insertUser()).id);
    await settle(db, { tourId }, { by: editor.id, played: [] });

    const outcome = await deleteTour(db, tourId);

    expect(outcome).toBe("hasEntries");
  });

  test("keeps its gigs, also those without entries", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const tourId = await putOnTour(db, [gig]);
    const editor = actor((await insertUser()).id);
    await settle(db, { tourId }, { by: editor.id, played: [] });

    const outcome = await deleteGig(db, root, gig.id);

    expect(outcome).toBe("hasEntries");
  });

  test("keeps band-level entries open", async ({ db, root, insertGig, insertUser }) => {
    const tourId = await putOnTour(db, [await insertGig()]);
    const editor = actor((await insertUser()).id);
    await settle(db, { tourId }, { by: editor.id, played: [] });

    const outcome = await addEntry(db, root, { actor: editor }, buildExpenseInput());

    expect(outcome).toBe("saved");
  });
});
