import { describe, expect } from "vitest";

import { addDays, todayIso } from "#lib/format.js";
import type { GigId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { buildGigBasicsInput, test } from "#lib/server/testing.js";

import { freezeEstimates } from "./frozenEstimate.service";
import { updateBasics } from "./gig.service";

const now = todayIso();

function plannedOf(db: Db, id: GigId) {
  return db.orm.Gig.where({ id })
    .select("plannedIncome", "plannedTravel", "plannedPeople", "plannedAt")
    .first();
}

describe("moving a frozen gig", () => {
  test.for([
    ["to today", now],
    ["to a later day", addDays(now, 3)],
  ] as const)("thaws its estimate when moved %s", async ([, date], { db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: addDays(now, -3) });
    await freezeEstimates(db, now);

    await updateBasics(db, id, buildGigBasicsInput({ date }));
    const planned = await plannedOf(db, id);

    expect(planned).toStrictEqual({
      plannedIncome: null,
      plannedTravel: null,
      plannedPeople: null,
      plannedAt: null,
    });
  });

  test("keeps its estimate when it stays in the past", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: addDays(now, -3) });
    await freezeEstimates(db, now);

    await updateBasics(db, id, buildGigBasicsInput({ date: addDays(now, -2) }));
    const planned = await plannedOf(db, id);

    expect(planned?.plannedAt).toBeInstanceOf(Temporal.Instant);
  });
});
