import { describe, expect } from "vitest";

import type { GigId } from "#lib/ids.js";
import { currentDay, dayText, toDay } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import { buildGigBasicsInput, test } from "#lib/server/testing.js";

import { freezeEstimates } from "./frozenEstimate.service";
import { updateBasics } from "./gig.service";

const now = dayText(currentDay());

function plannedOf(db: Db, id: GigId) {
  return db.orm.Gig.where({ id })
    .select("plannedIncome", "plannedTravel", "plannedPeople", "plannedAt")
    .first();
}

describe("moving a frozen gig", () => {
  test.for([
    ["to today", now],
    ["to a later day", toDay(now).add({ days: 3 }).toString()],
  ] as const)("thaws its estimate when moved %s", async ([, date], { db, insertGig }) => {
    const { id } = await insertGig({
      status: "confirmed",
      date: toDay(now).add({ days: -3 }).toString(),
    });
    await freezeEstimates(db, toDay(now));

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
    const { id } = await insertGig({
      status: "confirmed",
      date: toDay(now).add({ days: -3 }).toString(),
    });
    await freezeEstimates(db, toDay(now));

    await updateBasics(
      db,
      id,
      buildGigBasicsInput({ date: toDay(now).add({ days: -2 }).toString() }),
    );
    const planned = await plannedOf(db, id);

    expect(planned?.plannedAt).toBeInstanceOf(Temporal.Instant);
  });
});
