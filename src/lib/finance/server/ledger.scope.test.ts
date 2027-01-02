import { assert, describe, expect } from "vitest";

import { actor, buildExpenseInput, putOnTour } from "#lib/server/financeTesting.js";
import { buildTechInput, test } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { fakeId } from "#lib/testing/ids.js";

import { addEntry, deleteEntry, hasLedgerEntries, updateEntry } from "./ledger.service";
import { listAllEntries, listOwnEntries, listTourEntries } from "./ledgerList.service";

describe("entries on a tour or the band", () => {
  test("adds an entry to a tour and one to the band, each with its scope", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const tourId = await putOnTour(db, [await insertGig()]);
    const editor = await insertUser();
    const bus = buildExpenseInput({ date: "2026-10-01" });
    const rent = buildExpenseInput({ date: "2026-01-05" });

    const added = [
      await addEntry(db, root, { tourId, actor: actor(editor.id) }, bus),
      await addEntry(db, root, { actor: actor(editor.id) }, rent),
    ];
    const entries = await listAllEntries(db);

    expect(added).toStrictEqual(["saved", "saved"]);
    expect(entries.map((entry) => [entry.date, entry.scope.kind])).toStrictEqual([
      ["2026-10-01", "tour"],
      ["2026-01-05", "band"],
    ]);
    expect(entries[0]?.scope).toMatchObject({ kind: "tour", tour: { id: tourId } });
  });

  test("lists only the tour's own entries on the tour", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const tourId = await putOnTour(db, [gig]);
    const editor = actor((await insertUser()).id);
    await addEntry(db, root, { tourId, actor: editor }, buildExpenseInput({ amount: 270 }));
    await addEntry(db, root, { gigId: gig.id, actor: editor }, buildExpenseInput());
    await addEntry(db, root, { actor: editor }, buildExpenseInput());

    const entries = await listTourEntries(db, tourId);

    expect(entries.map((entry) => entry.amount)).toStrictEqual([270]);
  });

  test("refuses an entry on an unknown tour", async ({ db, root, insertUser }) => {
    const { id } = await insertUser();

    const added = await addEntry(
      db,
      root,
      { tourId: fakeId("tour"), actor: actor(id) },
      buildExpenseInput(),
    );

    expect(added).toBe("notFound");
  });

  test("lets a member book their own expense on the band, but no income", async ({
    db,
    root,
    insertUser,
  }) => {
    const { id: me } = await insertUser();
    const as = actor(me, "own");

    const outcomes = [
      await addEntry(db, root, { actor: as }, buildExpenseInput({ heldById: me })),
      await addEntry(db, root, { actor: as }, buildExpenseInput({ direction: "income" })),
    ];

    expect(outcomes).toStrictEqual(["saved", "refused"]);
  });

  test("lets the sound engineer book on a tour they mix a gig of, never on the band", async ({
    db,
    root,
    insertGig,
    insertCrew,
  }) => {
    const [mixed, other] = [await insertGig(), await insertGig()];
    const [theirs, foreign] = [await putOnTour(db, [mixed]), await putOnTour(db, [other])];
    const crew = await insertCrew();
    await updateTech(db, mixed.id, buildTechInput({ soundEngineers: [crew.id] }));
    const as = actor(crew.id, "paidByMe");
    const paid = buildExpenseInput({ heldById: crew.id });

    const outcomes = [
      await addEntry(db, root, { tourId: theirs, actor: as }, paid),
      await addEntry(db, root, { tourId: foreign, actor: as }, paid),
      await addEntry(db, root, { actor: as }, paid),
    ];

    expect(outcomes).toStrictEqual(["saved", "notFound", "refused"]);
  });

  test("refuses a tour entry once its sound engineer mixes no gig on the tour", async ({
    db,
    root,
    insertGig,
    insertCrew,
  }) => {
    const gig = await insertGig();
    const tourId = await putOnTour(db, [gig]);
    const crew = await insertCrew();
    await updateTech(db, gig.id, buildTechInput({ soundEngineers: [crew.id] }));
    const as = actor(crew.id, "paidByMe");
    await addEntry(db, root, { tourId, actor: as }, buildExpenseInput({ heldById: crew.id }));
    const [entry] = await listOwnEntries(db, crew.id);
    assert(entry);
    const target = { tourId, id: entry.id, actor: as };
    const change = buildExpenseInput({ heldById: crew.id });
    const whileMixing = await updateEntry(db, root, target, change);
    const [changed] = await listOwnEntries(db, crew.id);
    await updateTech(db, gig.id, buildTechInput({ soundEngineers: [] }));

    const outcomes = [
      whileMixing,
      await updateEntry(db, root, target, buildExpenseInput({ heldById: crew.id })),
      await deleteEntry(db, root, target),
    ];

    expect(outcomes).toStrictEqual(["saved", "refused", "refused"]);
    expect(await listOwnEntries(db, crew.id)).toStrictEqual([changed]);
  });

  test("changes and deletes an entry only within its own scope", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const tourId = await putOnTour(db, [await insertGig()]);
    const editor = actor((await insertUser()).id);
    await addEntry(db, root, { tourId, actor: editor }, buildExpenseInput());
    const [entry] = await listTourEntries(db, tourId);
    assert(entry);

    const updated = await updateEntry(
      db,
      root,
      { id: entry.id, actor: editor },
      buildExpenseInput(),
    );
    await deleteEntry(db, root, { id: entry.id, actor: editor });

    expect(updated).toBe("notFound");
    expect(await listTourEntries(db, tourId)).toStrictEqual([entry]);
  });

  test("lists a person's own entries on tours and the band too", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const tourId = await putOnTour(db, [await insertGig()]);
    const { id: me } = await insertUser();
    const as = actor(me, "own");
    await addEntry(db, root, { tourId, actor: as }, buildExpenseInput({ heldById: me }));
    await addEntry(db, root, { actor: as }, buildExpenseInput({ heldById: me }));

    const entries = await listOwnEntries(db, me);

    expect(entries.map((entry) => entry.scope.kind).toSorted()).toStrictEqual(["band", "tour"]);
  });

  test("tells whether a tour has entries of its own", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const tourId = await putOnTour(db, [gig]);
    const editor = actor((await insertUser()).id);
    await addEntry(db, root, { gigId: gig.id, actor: editor }, buildExpenseInput());
    const before = await hasLedgerEntries(db, { tourId });
    await addEntry(db, root, { tourId, actor: editor }, buildExpenseInput());

    const after = await hasLedgerEntries(db, { tourId });

    expect([before, after]).toStrictEqual([false, true]);
  });
});
