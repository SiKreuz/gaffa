import { assert, describe, expect } from "vitest";

import type { GigId, UserId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import {
  actor,
  buildExpenseInput,
  putOnTour,
  receiptFile,
  settleEntry,
} from "#lib/server/financeTesting.js";
import { buildTechInput, test } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import type { ScopeIds } from "../entryScope";
import { addEntry, deleteEntry, updateEntry } from "./ledger.service";
import { listOwnEntries } from "./ledgerList.service";
import { openReceipt } from "./receipt.service";
import { settle } from "./settle.service";

type Submitted = { root: string; gigId: GigId; crewId: UserId; scope: ScopeIds };

const mix = (db: Db, gigId: GigId, soundEngineers: UserId[]) =>
  updateTech(db, gigId, buildTechInput({ soundEngineers }));

async function submitThenLeave(db: Db, { root, gigId, crewId, scope }: Submitted) {
  await mix(db, gigId, [crewId]);
  const as = actor(crewId, "paidByMe");
  const paid = buildExpenseInput({ heldById: crewId });
  await addEntry(db, root, { ...scope, actor: as }, paid);
  await mix(db, gigId, []);
  const [entry] = await listOwnEntries(db, crewId);
  assert(entry);
  return { entry, as, paid, target: { ...scope, id: entry.id, actor: as } };
}

describe("the own entries of a sound engineer who was replaced", () => {
  test("still take changes and a receipt, which they can open", async ({
    db,
    root,
    insertGig,
    insertCrew,
  }) => {
    const [{ id: gigId }, { id: crewId }] = [await insertGig(), await insertCrew()];
    const submitted = { root, gigId, crewId, scope: { gigId } };
    const { entry, as, paid, target } = await submitThenLeave(db, submitted);

    const outcome = await updateEntry(db, root, target, { ...paid, receipt: receiptFile() });

    expect(outcome).toBe("saved");
    expect(await openReceipt(db, root, { id: entry.id, actor: as })).toBeDefined();
  });

  test("can be deleted", async ({ db, root, insertGig, insertCrew }) => {
    const [{ id: gigId }, { id: crewId }] = [await insertGig(), await insertCrew()];
    const submitted = { root, gigId, crewId, scope: { gigId } };
    const { target } = await submitThenLeave(db, submitted);

    const outcome = await deleteEntry(db, root, target);

    expect(outcome).toBe("deleted");
    expect(await listOwnEntries(db, crewId)).toStrictEqual([]);
  });

  test("can be changed on a tour too", async ({ db, root, insertGig, insertCrew }) => {
    const [gig, { id: crewId }] = [await insertGig(), await insertCrew()];
    const tourId = await putOnTour(db, [gig]);
    const submitted = { root, gigId: gig.id, crewId, scope: { tourId } };
    const { paid, target } = await submitThenLeave(db, submitted);

    expect(await updateEntry(db, root, target, paid)).toBe("saved");
  });

  test("stay locked once finance ticked a check", async ({ db, root, insertGig, insertCrew }) => {
    const [{ id: gigId }, { id: crewId }] = [await insertGig(), await insertCrew()];
    const submitted = { root, gigId, crewId, scope: { gigId } };
    const { entry, paid, target } = await submitThenLeave(db, submitted);
    await settleEntry(db, entry.id, crewId);

    const outcomes = [
      await updateEntry(db, root, target, paid),
      await deleteEntry(db, root, target),
    ];

    expect(outcomes).toStrictEqual(["settled", "settled"]);
  });

  test("stay locked once the gig is settled", async ({ db, root, insertGig, insertCrew }) => {
    const [{ id: gigId }, { id: crewId }] = [await insertGig(), await insertCrew()];
    const submitted = { root, gigId, crewId, scope: { gigId } };
    const { paid, target } = await submitThenLeave(db, submitted);
    await settle(db, { gigId }, { by: crewId, played: [] });

    const outcomes = [
      await updateEntry(db, root, target, paid),
      await deleteEntry(db, root, target),
    ];

    expect(outcomes).toStrictEqual(["booksLocked", "booksLocked"]);
  });

  test("can't move to another gig, and no new ones are taken", async ({
    db,
    root,
    insertGig,
    insertCrew,
  }) => {
    const [{ id: gigId }, other, { id: crewId }] = [
      await insertGig(),
      await insertGig(),
      await insertCrew(),
    ];
    const submitted = { root, gigId, crewId, scope: { gigId } };
    const { entry, as, paid } = await submitThenLeave(db, submitted);

    const outcomes = [
      await updateEntry(db, root, { gigId: other.id, id: entry.id, actor: as }, paid),
      await addEntry(db, root, { gigId, actor: as }, paid),
    ];

    expect(outcomes).toStrictEqual(["notFound", "notFound"]);
    expect(await listOwnEntries(db, crewId)).toStrictEqual([entry]);
  });
});
