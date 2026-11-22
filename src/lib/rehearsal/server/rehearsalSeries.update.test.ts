import { faker } from "@faker-js/faker";
import { assert, describe, expect } from "vitest";

import type { Db } from "#lib/server/db.js";
import { test } from "#lib/server/testing.js";
import { buildRehearsalInput, buildRehearsalSeriesInput } from "#lib/testing/rehearsalFixtures.js";

import type { RehearsalSeriesInput } from "../rehearsal.schema";
import type { Rehearsal } from "../rehearsal.types";
import { deleteRehearsal, listRehearsals, updateRehearsal } from "./rehearsal.service";
import { answerRehearsal } from "./rehearsalRsvp.service";
import { createRehearsalSeries, topUpSeries, updateSeriesFrom } from "./rehearsalSeries.service";

const today = "2026-11-14";

async function weeklyTuesdays(db: Db, overrides: Partial<RehearsalSeriesInput> = {}) {
  await createRehearsalSeries(
    db,
    buildRehearsalSeriesInput({ from: today, start: "19:00", end: "22:00", ...overrides }),
    today,
  );
  return listRehearsals(db);
}

function on(rehearsals: Rehearsal[], date: string): Rehearsal {
  const rehearsal = rehearsals.find((candidate) => candidate.date === date);
  assert(rehearsal, `no rehearsal on ${date}`);
  return rehearsal;
}

const change = (overrides: Partial<RehearsalSeriesInput> = {}) =>
  buildRehearsalSeriesInput({ weekday: "tue", start: "18:00", end: "21:00", ...overrides });

describe("updating a rehearsal series from a date on", () => {
  test("changes that date and all later ones and leaves earlier ones", async ({ db }) => {
    const before = await weeklyTuesdays(db, { until: "2026-12-08" });
    const input = change({ until: "2026-12-08" });

    const found = await updateSeriesFrom(db, on(before, "2026-11-24").id, input, today);
    const after = await listRehearsals(db);

    expect(found).toBe(true);
    expect(after.map(({ date, start, place }) => ({ date, start, place }))).toStrictEqual([
      { date: "2026-11-17", start: "19:00", place: on(before, "2026-11-17").place },
      { date: "2026-11-24", start: "18:00", place: input.place },
      { date: "2026-12-01", start: "18:00", place: input.place },
      { date: "2026-12-08", start: "18:00", place: input.place },
    ]);
  });

  test("keeps the answers already given", async ({ db, insertUser }) => {
    const before = await weeklyTuesdays(db, { until: "2026-12-01" });
    const { id: userId } = await insertUser();
    const rehearsalId = on(before, "2026-12-01").id;
    await answerRehearsal(db, { rehearsalId, userId, answer: "yes" });

    await updateSeriesFrom(db, on(before, "2026-11-24").id, change(), today);
    const after = await listRehearsals(db);

    expect(on(after, "2026-12-01").rsvps).toStrictEqual([{ userId, answer: "yes" }]);
  });

  test("leaves a rehearsal that was changed on its own", async ({ db }) => {
    const before = await weeklyTuesdays(db, { until: "2026-12-01" });
    const own = buildRehearsalInput({ date: "2026-12-01", start: "10:00", end: "12:00" });
    await updateRehearsal(db, on(before, "2026-12-01").id, own);

    await updateSeriesFrom(db, on(before, "2026-11-24").id, change(), today);
    const after = await listRehearsals(db);

    expect(on(after, "2026-12-01")).toMatchObject({ start: "10:00", detached: true });
  });

  test("takes the edited rehearsal back into the series", async ({ db }) => {
    const before = await weeklyTuesdays(db, { until: "2026-12-01" });
    const { id } = on(before, "2026-11-24");
    await updateRehearsal(db, id, buildRehearsalInput({ date: "2026-11-24" }));

    await updateSeriesFrom(db, id, change(), today);
    const after = await listRehearsals(db);

    expect(on(after, "2026-11-24")).toMatchObject({ start: "18:00", detached: false });
  });

  test("gives dates filled later the new times", async ({ db }) => {
    const before = await weeklyTuesdays(db);

    await updateSeriesFrom(db, on(before, "2026-11-24").id, change(), today);
    await topUpSeries(db, "2026-11-28");
    const after = await listRehearsals(db);

    expect(on(after, "2027-02-16").start).toBe("18:00");
  });

  test("removes the dates after a new, earlier end", async ({ db }) => {
    const before = await weeklyTuesdays(db);

    await updateSeriesFrom(db, on(before, "2026-11-24").id, change({ until: "2026-12-01" }), today);
    await topUpSeries(db, today);
    const after = await listRehearsals(db);

    expect(after.map(({ date }) => date)).toStrictEqual(["2026-11-17", "2026-11-24", "2026-12-01"]);
    expect(after.at(-1)?.series?.until).toBe("2026-12-01");
  });

  test("fills every date again when an earlier end is removed", async ({ db }) => {
    const before = await weeklyTuesdays(db);
    const { id } = on(before, "2026-11-24");
    await updateSeriesFrom(db, id, change({ until: "2026-12-01" }), today);

    await updateSeriesFrom(db, id, change(), today);
    const after = await listRehearsals(db);

    expect(after.map(({ date }) => date)).toStrictEqual(before.map(({ date }) => date));
  });

  test("keeps a date deleted on its own deleted when the end is removed", async ({ db }) => {
    const before = await weeklyTuesdays(db);
    const { id } = on(before, "2026-11-24");
    await deleteRehearsal(db, on(before, "2026-12-15").id);
    await updateSeriesFrom(db, id, change({ until: "2026-12-01" }), today);

    await updateSeriesFrom(db, id, change(), today);
    const after = await listRehearsals(db);

    expect(after.map(({ date }) => date)).toStrictEqual(
      before.map(({ date }) => date).filter((date) => date !== "2026-12-15"),
    );
  });

  test("returns false for an unknown rehearsal", async ({ db }) => {
    const found = await updateSeriesFrom(db, faker.string.uuid(), change(), today);

    expect(found).toBe(false);
  });

  test("returns false for a rehearsal outside a series", async ({ db, insertRehearsal }) => {
    const { id } = await insertRehearsal();

    const found = await updateSeriesFrom(db, id, change(), today);

    expect(found).toBe(false);
  });
});

describe("moving a rehearsal series to another weekday", () => {
  test("moves that date and all later ones and leaves earlier ones", async ({ db }) => {
    const before = await weeklyTuesdays(db, { until: "2026-12-10" });

    await updateSeriesFrom(
      db,
      on(before, "2026-11-24").id,
      change({ weekday: "thu", until: "2026-12-10" }),
      today,
    );
    const after = await listRehearsals(db);

    expect(after.map(({ date, series }) => [date, series?.weekday])).toStrictEqual([
      ["2026-11-17", "tue"],
      ["2026-11-26", "thu"],
      ["2026-12-03", "thu"],
      ["2026-12-10", "thu"],
    ]);
  });

  test("starts the answers over on the moved dates", async ({ db, insertUser }) => {
    const before = await weeklyTuesdays(db, { until: "2026-12-01" });
    const { id: userId } = await insertUser();
    await answerRehearsal(db, { rehearsalId: on(before, "2026-11-17").id, userId, answer: "no" });
    await answerRehearsal(db, { rehearsalId: on(before, "2026-11-24").id, userId, answer: "yes" });

    await updateSeriesFrom(db, on(before, "2026-11-24").id, change({ weekday: "wed" }), today);
    const after = await listRehearsals(db);

    expect(on(after, "2026-11-17").rsvps).toStrictEqual([{ userId, answer: "no" }]);
    expect(on(after, "2026-11-25").rsvps).toStrictEqual([]);
  });

  test("leaves past dates as they were when moved from a past date", async ({ db }) => {
    const before = await weeklyTuesdays(db, { from: "2026-10-27", until: "2026-11-24" });

    await updateSeriesFrom(
      db,
      on(before, "2026-10-27").id,
      change({ weekday: "wed", until: "2026-11-24" }),
      today,
    );
    const after = await listRehearsals(db);

    expect(after.map(({ date, series }) => [date, series?.weekday])).toStrictEqual([
      ["2026-10-27", "tue"],
      ["2026-11-03", "tue"],
      ["2026-11-10", "tue"],
      ["2026-11-18", "wed"],
    ]);
  });

  test("keeps the answers on past dates when moved from a past date", async ({
    db,
    insertUser,
  }) => {
    const before = await weeklyTuesdays(db, { from: "2026-10-27", until: "2026-11-24" });
    const { id: userId } = await insertUser();
    await answerRehearsal(db, { rehearsalId: on(before, "2026-11-03").id, userId, answer: "no" });

    await updateSeriesFrom(db, on(before, "2026-10-27").id, change({ weekday: "wed" }), today);
    const after = await listRehearsals(db);

    expect(on(after, "2026-11-03").rsvps).toStrictEqual([{ userId, answer: "no" }]);
  });

  test("keeps a rehearsal that was changed on its own", async ({ db }) => {
    const before = await weeklyTuesdays(db, { until: "2026-12-01" });
    await updateRehearsal(
      db,
      on(before, "2026-12-01").id,
      buildRehearsalInput({ date: "2026-12-01" }),
    );

    await updateSeriesFrom(
      db,
      on(before, "2026-11-24").id,
      change({ weekday: "wed", until: "2026-12-02" }),
      today,
    );
    const after = await listRehearsals(db);

    expect(after.map(({ date }) => date)).toStrictEqual([
      "2026-11-17",
      "2026-11-25",
      "2026-12-01",
      "2026-12-02",
    ]);
    expect(on(after, "2026-12-01").series?.weekday).toBe("wed");
  });

  test("brings the old weekday back when moved back", async ({ db }) => {
    const before = await weeklyTuesdays(db, { until: "2026-12-01" });
    await updateSeriesFrom(
      db,
      on(before, "2026-11-24").id,
      change({ weekday: "wed", until: "2026-12-01" }),
      today,
    );
    const moved = await listRehearsals(db);

    await updateSeriesFrom(
      db,
      on(moved, "2026-11-25").id,
      change({ weekday: "tue", until: "2026-12-01" }),
      today,
    );
    const after = await listRehearsals(db);

    expect(after.map(({ date }) => date)).toStrictEqual(["2026-11-17", "2026-12-01"]);
  });
});

describe("changing one rehearsal of a series", () => {
  test("keeps it to one day when an end date is posted", async ({ db }) => {
    const before = await weeklyTuesdays(db, { until: "2026-11-17" });

    await updateRehearsal(
      db,
      on(before, "2026-11-17").id,
      buildRehearsalInput({ date: "2026-11-17", endDate: "2026-11-19" }),
    );
    const [after] = await listRehearsals(db);

    expect(after?.endDate).toBeNull();
  });

  test("marks it as changed on its own", async ({ db }) => {
    const before = await weeklyTuesdays(db, { until: "2026-11-24" });

    await updateRehearsal(
      db,
      on(before, "2026-11-24").id,
      buildRehearsalInput({ date: "2026-11-24" }),
    );
    const after = await listRehearsals(db);

    expect(after.map(({ detached }) => detached)).toStrictEqual([false, true]);
  });

  test("leaves its old date empty when moved to another day", async ({ db }) => {
    const before = await weeklyTuesdays(db, { until: "2026-12-01" });

    await updateRehearsal(
      db,
      on(before, "2026-11-24").id,
      buildRehearsalInput({ date: "2026-11-25" }),
    );
    await topUpSeries(db, today);
    const after = await listRehearsals(db);

    expect(after.map(({ date }) => date)).toStrictEqual(["2026-11-17", "2026-11-25", "2026-12-01"]);
  });
});
