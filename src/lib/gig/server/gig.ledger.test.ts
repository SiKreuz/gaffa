import { describe, expect } from "vitest";

import { addGigEntry } from "#lib/finance/server/ledger.service.js";
import { actor, buildLedgerEntryInput } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";

import { getGig } from "./gig.service";
import { deleteGig } from "./gigDelete.service";

describe("gig with ledger entries", () => {
  test("refuses to delete a gig with entries", async ({ db, insertGig, insertUser, root }) => {
    const { id } = await insertGig();
    const { id: userId } = await insertUser();
    await addGigEntry(db, root, { gigId: id, actor: actor(userId) }, buildLedgerEntryInput());

    const outcome = await deleteGig(db, root, id);
    const gig = await getGig(db, id);

    expect(outcome).toBe("hasEntries");
    expect(gig?.id).toBe(id);
  });

  test("deletes a gig without entries", async ({ db, insertGig, root }) => {
    const { id } = await insertGig();

    const outcome = await deleteGig(db, root, id);

    expect(outcome).toBe("deleted");
  });
});
