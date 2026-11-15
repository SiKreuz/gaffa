import { faker } from "@faker-js/faker";
import { assert, describe, expect } from "vitest";

import type { Weekday } from "#lib/enums.js";
import { addDays } from "#lib/format.js";
import { test } from "#lib/server/testing.js";

import type { RehearsalSeriesInput } from "../rehearsal.schema";
import { deleteRehearsal, listRehearsals } from "./rehearsal.service";
import { createRehearsalSeries, topUpSeries } from "./rehearsalSeries.service";

const today = "2026-11-14";

function buildSeriesInput(overrides: Partial<RehearsalSeriesInput> = {}): RehearsalSeriesInput {
  return {
    weekday: "tue",
    from: today,
    until: null,
    start: "19:00",
    end: "22:00",
    place: faker.location.street(),
    notes: faker.lorem.sentence(),
    ...overrides,
  };
}

async function datesOf(db: Parameters<typeof listRehearsals>[0]) {
  const rehearsals = await listRehearsals(db);
  return rehearsals.map((rehearsal) => rehearsal.date);
}

describe("rehearsal series service", () => {
  test("creates one rehearsal per week with the same times, place and notes", async ({ db }) => {
    const input = buildSeriesInput({ until: "2026-12-01" });

    const count = await createRehearsalSeries(db, input, today);
    const rehearsals = await listRehearsals(db);

    expect(count).toBe(3);
    expect(
      rehearsals.map(({ date, start, end, place, notes }) => ({ date, start, end, place, notes })),
    ).toStrictEqual(
      ["2026-11-17", "2026-11-24", "2026-12-01"].map((date) => ({
        date,
        start: input.start,
        end: input.end,
        place: input.place,
        notes: input.notes,
      })),
    );
  });

  test("links each rehearsal to its series", async ({ db }) => {
    await createRehearsalSeries(db, buildSeriesInput({ until: "2026-11-17" }), today);

    const [rehearsal] = await listRehearsals(db);

    expect(rehearsal?.series).toMatchObject({ weekday: "tue", until: "2026-11-17" });
    expect(rehearsal?.detached).toBe(false);
  });

  test("fills a series without an end 84 days ahead", async ({ db }) => {
    await createRehearsalSeries(db, buildSeriesInput(), today);

    const dates = await datesOf(db);

    expect(dates.at(0)).toBe("2026-11-17");
    expect(dates.at(-1)).toBe("2027-02-02");
    expect(dates).toHaveLength(12);
  });

  test("creates dates before today when the series starts in the past", async ({ db }) => {
    await createRehearsalSeries(
      db,
      buildSeriesInput({ from: "2026-11-01", until: "2026-11-17" }),
      today,
    );

    const dates = await datesOf(db);

    expect(dates).toStrictEqual(["2026-11-03", "2026-11-10", "2026-11-17"]);
  });

  test("tops up nothing on the same day", async ({ db }) => {
    await createRehearsalSeries(db, buildSeriesInput(), today);
    const before = await datesOf(db);

    await topUpSeries(db, today);
    await topUpSeries(db, today);
    const after = await datesOf(db);

    expect(after).toStrictEqual(before);
  });

  test("adds the dates that come into reach as time goes on", async ({ db }) => {
    await createRehearsalSeries(db, buildSeriesInput(), today);

    await topUpSeries(db, addDays(today, 14));
    const dates = await datesOf(db);

    expect(dates.at(-1)).toBe("2027-02-16");
    expect(dates).toHaveLength(14);
  });

  test("stops at the end date of the series", async ({ db }) => {
    await createRehearsalSeries(db, buildSeriesInput({ until: "2026-12-01" }), today);

    await topUpSeries(db, "2026-11-30");
    const dates = await datesOf(db);

    expect(dates).toStrictEqual(["2026-11-17", "2026-11-24", "2026-12-01"]);
  });

  test("never brings back a deleted date", async ({ db }) => {
    await createRehearsalSeries(db, buildSeriesInput(), today);
    const [first] = await listRehearsals(db);
    assert(first);
    await deleteRehearsal(db, first.id);

    await topUpSeries(db, today);
    const dates = await datesOf(db);

    expect(dates).not.toContain("2026-11-17");
  });

  test.for<{ weekday: Weekday; first: string }>([
    { weekday: "sat", first: "2026-11-14" },
    { weekday: "sun", first: "2026-11-15" },
  ])("fills a $weekday series beside another one", async ({ weekday, first }, { db }) => {
    await createRehearsalSeries(db, buildSeriesInput({ until: "2026-11-24" }), today);
    await createRehearsalSeries(db, buildSeriesInput({ weekday, until: first }), today);

    await topUpSeries(db, today);
    const dates = await datesOf(db);

    expect(dates).toStrictEqual([first, "2026-11-17", "2026-11-24"]);
  });

  test("leaves single rehearsals alone", async ({ db, insertRehearsal }) => {
    const { id } = await insertRehearsal({ date: "2026-11-20" });

    await topUpSeries(db, today);
    const rehearsals = await listRehearsals(db);

    expect(rehearsals).toMatchObject([{ id, series: null, detached: false }]);
  });
});
