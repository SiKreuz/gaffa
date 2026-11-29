import { assert, describe, expect } from "vitest";

import { actor, buildExpenseInput, settleEntry } from "#lib/server/financeTesting.js";
import { buildTechInput, test } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { fakeId } from "#lib/testing/ids.js";

import { addGigEntry, deleteGigEntry, updateGigEntry } from "./ledger.service";
import { listGigEntries, listOwnEntries } from "./ledgerList.service";

describe("ledger access", () => {
  test("lets a member add an expense they paid or the band account paid", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const { id: me } = await insertUser();
    const by = { gigId, actor: actor(me, "own") };

    const outcomes = [
      await addGigEntry(db, root, by, buildExpenseInput({ heldById: me })),
      await addGigEntry(db, root, by, buildExpenseInput({ heldById: null })),
    ];

    expect(outcomes).toStrictEqual(["saved", "saved"]);
  });

  test("refuses a member's income and an expense for someone else", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const [me, other] = [await insertUser(), await insertUser()];
    const by = { gigId, actor: actor(me.id, "own") };

    const outcomes = [
      await addGigEntry(db, root, by, buildExpenseInput({ direction: "income", heldById: me.id })),
      await addGigEntry(db, root, by, buildExpenseInput({ heldById: other.id })),
    ];

    expect(outcomes).toStrictEqual(["refused", "refused"]);
    expect(await listGigEntries(db, gigId)).toStrictEqual([]);
  });

  test("lets a member change and delete only their own entry", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const [me, other] = [await insertUser(), await insertUser()];
    await addGigEntry(
      db,
      root,
      { gigId, actor: actor(me.id) },
      buildExpenseInput({ heldById: me.id }),
    );
    await addGigEntry(
      db,
      root,
      { gigId, actor: actor(other.id) },
      buildExpenseInput({ heldById: other.id }),
    );
    const entries = await listGigEntries(db, gigId);
    const mine = entries.find((entry) => entry.heldBy?.id === me.id);
    const theirs = entries.find((entry) => entry.heldBy?.id === other.id);
    assert(mine && theirs);
    const as = actor(me.id, "own");

    const outcomes = [
      await updateGigEntry(
        db,
        root,
        { gigId, id: mine.id, actor: as },
        buildExpenseInput({ heldById: me.id }),
      ),
      await updateGigEntry(
        db,
        root,
        { gigId, id: theirs.id, actor: as },
        buildExpenseInput({ heldById: me.id }),
      ),
      await deleteGigEntry(db, root, { gigId, id: theirs.id, actor: as }),
    ];

    expect(outcomes).toStrictEqual(["saved", "refused", "refused"]);
    expect(await listGigEntries(db, gigId)).toContainEqual(theirs);
  });

  test.for(["fee", "merch", "buyout"] as const)(
    "refuses a member's expense in the category %s",
    async (category, { db, root, insertGig, insertUser }) => {
      const { id: gigId } = await insertGig();
      const { id: me } = await insertUser();

      const outcome = await addGigEntry(
        db,
        root,
        { gigId, actor: actor(me, "own") },
        buildExpenseInput({ category, heldById: me }),
      );

      expect(outcome).toBe("refused");
    },
  );

  test("lets a member keep the category an editor gave their entry", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const [editor, me] = [await insertUser(), await insertUser()];
    const booked = buildExpenseInput({ category: "fee", heldById: me.id });
    await addGigEntry(db, root, { gigId, actor: actor(editor.id) }, booked);
    const [entry] = await listGigEntries(db, gigId);
    assert(entry);
    const target = { gigId, id: entry.id, actor: actor(me.id, "own") };

    const outcomes = [
      await updateGigEntry(db, root, target, { ...booked, category: "merch" }),
      await updateGigEntry(db, root, target, booked),
    ];

    expect(outcomes).toStrictEqual(["refused", "saved"]);
  });

  test("refuses an entry held by a person who doesn't exist", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const editor = await insertUser();
    const by = { gigId, actor: actor(editor.id) };
    await addGigEntry(db, root, by, buildExpenseInput());
    const [entry] = await listGigEntries(db, gigId);
    assert(entry);
    const nobody = buildExpenseInput({ heldById: fakeId("user") });

    const outcomes = [
      await addGigEntry(db, root, by, nobody),
      await updateGigEntry(db, root, { ...by, id: entry.id }, nobody),
    ];

    expect(outcomes).toStrictEqual(["unknownPerson", "unknownPerson"]);
    expect(await listGigEntries(db, gigId)).toStrictEqual([entry]);
  });

  test("refuses a member moving their entry to someone else", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const [me, other] = [await insertUser(), await insertUser()];
    const as = actor(me.id, "own");
    await addGigEntry(db, root, { gigId, actor: as }, buildExpenseInput({ heldById: me.id }));
    const [entry] = await listGigEntries(db, gigId);
    assert(entry);

    const outcome = await updateGigEntry(
      db,
      root,
      { gigId, id: entry.id, actor: as },
      buildExpenseInput({ heldById: other.id }),
    );

    expect(outcome).toBe("refused");
  });

  test("locks a settled entry, also for editors", async ({ db, root, insertGig, insertUser }) => {
    const { id: gigId } = await insertGig();
    const [editor, member] = [await insertUser(), await insertUser()];
    const by = { gigId, actor: actor(editor.id) };
    await addGigEntry(db, root, by, buildExpenseInput({ heldById: member.id }));
    const [entry] = await listGigEntries(db, gigId);
    assert(entry);
    await settleEntry(db, entry.id, editor.id);
    const target = { gigId, id: entry.id, actor: actor(editor.id) };

    const outcomes = [
      await updateGigEntry(db, root, target, buildExpenseInput()),
      await deleteGigEntry(db, root, target),
    ];

    expect(outcomes).toStrictEqual(["settled", "settled"]);
    expect(await listGigEntries(db, gigId)).toHaveLength(1);
  });

  test("lets the sound engineer add only what they paid, on the gigs they mix", async ({
    db,
    root,
    insertGig,
    insertCrew,
  }) => {
    const [mixed, other] = [await insertGig(), await insertGig()];
    const crew = await insertCrew();
    await updateTech(db, mixed.id, buildTechInput({ soundEngineer: crew.id }));
    const as = actor(crew.id, "paidByMe");

    const outcomes = [
      await addGigEntry(
        db,
        root,
        { gigId: mixed.id, actor: as },
        buildExpenseInput({ heldById: crew.id }),
      ),
      await addGigEntry(
        db,
        root,
        { gigId: mixed.id, actor: as },
        buildExpenseInput({ heldById: null }),
      ),
      await addGigEntry(
        db,
        root,
        { gigId: other.id, actor: as },
        buildExpenseInput({ heldById: crew.id }),
      ),
    ];

    expect(outcomes).toStrictEqual(["saved", "refused", "notFound"]);
  });

  test("refuses a former sound engineer changing their entry, but still lists it", async ({
    db,
    root,
    insertGig,
    insertCrew,
  }) => {
    const { id: gigId } = await insertGig();
    const crew = await insertCrew();
    await updateTech(db, gigId, buildTechInput({ soundEngineer: crew.id }));
    const as = actor(crew.id, "paidByMe");
    await addGigEntry(db, root, { gigId, actor: as }, buildExpenseInput({ heldById: crew.id }));
    const [entry] = await listOwnEntries(db, crew.id);
    assert(entry);
    await updateTech(db, gigId, buildTechInput({ soundEngineer: "" }));
    const target = { gigId, id: entry.id, actor: as };

    const outcomes = [
      await updateGigEntry(db, root, target, buildExpenseInput({ heldById: crew.id })),
      await deleteGigEntry(db, root, target),
    ];

    expect(outcomes).toStrictEqual(["refused", "refused"]);
    expect(await listOwnEntries(db, crew.id)).toStrictEqual([entry]);
  });

  test("lists a person's own entries with their gig, newest first", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const [me, other] = [await insertUser(), await insertUser()];
    const by = { gigId: gig.id, actor: actor(me.id) };
    await addGigEntry(db, root, by, buildExpenseInput({ heldById: me.id, date: "2026-11-14" }));
    await addGigEntry(db, root, by, buildExpenseInput({ heldById: null, date: "2026-11-16" }));
    await addGigEntry(db, root, by, buildExpenseInput({ heldById: other.id }));
    await addGigEntry(db, root, { gigId: gig.id, actor: actor(other.id) }, buildExpenseInput());

    const entries = await listOwnEntries(db, me.id);

    expect(entries.map((entry) => entry.date)).toStrictEqual(["2026-11-16", "2026-11-14"]);
    expect(entries[0]?.gig).toMatchObject({ id: gig.id, title: gig.title, date: gig.date });
  });
});
