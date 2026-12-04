import { describe, expect } from "vitest";

import { toDay } from "#lib/server/clock.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { buildRehearsalSeriesInput } from "#lib/testing/rehearsalFixtures.js";

import { setAutoYes } from "./rehearsalAutoYes.service";
import { updateSeriesFrom } from "./rehearsalSeries.service";

const today = "2026-11-14";
const day = toDay(today);

describe("rehearsal series with unknown ids", () => {
  test("updating from an unknown rehearsal returns false", async ({ db }) => {
    const change = buildRehearsalSeriesInput({ weekday: "tue" });

    const found = await updateSeriesFrom(db, fakeId("rehearsal"), change, day);

    expect(found).toBe(false);
  });

  test("auto-yes for an unknown series returns false", async ({ db, insertUser }) => {
    const { id: userId } = await insertUser();
    const seriesId = fakeId("rehearsalSeries");

    const found = await setAutoYes(db, { seriesId, userId, on: true, today: day });

    expect(found).toBe(false);
  });
});
