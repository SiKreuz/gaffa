import { describe, expect } from "vitest";

import { actor, buildExpenseInput, putOnTour } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";

import type { ScopeIds } from "../entryScope";
import type { OwnEntry } from "../finance.types";
import { addEntry } from "./ledger.service";
import { listOwnEntries } from "./ledgerList.service";
import { settle } from "./settle.service";

const lockedById = (entries: readonly OwnEntry[]) =>
  Object.fromEntries(
    entries.map(({ scope, booksLocked }) => {
      if (scope.kind === "band") {
        return ["band", booksLocked];
      }
      return [scope.kind === "gig" ? scope.gig.id : scope.tour.id, booksLocked];
    }),
  );

describe("own entries", () => {
  test("say whether their gig or tour is settled", async ({ db, root, insertGig, insertUser }) => {
    const [open, settled, onTour] = [await insertGig(), await insertGig(), await insertGig()];
    const tourId = await putOnTour(db, [onTour]);
    const { id: me } = await insertUser();
    const scopes: ScopeIds[] = [
      { gigId: open.id },
      { gigId: settled.id },
      { gigId: onTour.id },
      { tourId },
      {},
    ];
    for (const scope of scopes) {
      const input = buildExpenseInput({ heldById: me });
      await addEntry(db, root, { ...scope, actor: actor(me) }, input);
    }
    await settle(db, { gigId: settled.id }, { by: me, played: [] });
    await settle(db, { tourId }, { by: me, played: [] });

    const entries = await listOwnEntries(db, me);

    expect(lockedById(entries)).toStrictEqual({
      [open.id]: false,
      [settled.id]: true,
      [onTour.id]: true,
      [tourId]: true,
      band: false,
    });
  });
});
