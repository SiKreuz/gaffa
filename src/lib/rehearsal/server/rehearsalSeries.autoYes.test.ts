import { faker } from "@faker-js/faker";
import { assert, describe, expect } from "vitest";

import { answerOf } from "#lib/rsvp/roster.js";
import type { Db } from "#lib/server/db.js";
import { test } from "#lib/server/testing.js";
import { buildRehearsalSeriesInput } from "#lib/testing/rehearsalFixtures.js";

import { cancelRehearsal, listRehearsals } from "./rehearsal.service";
import { listSeriesFor, setAutoYes } from "./rehearsalAutoYes.service";
import { answerRehearsal } from "./rehearsalRsvp.service";
import { createRehearsalSeries, topUpSeries, updateSeriesFrom } from "./rehearsalSeries.service";

const today = "2026-11-14";

async function seriesIds(db: Db): Promise<Set<string>> {
  const rehearsals = await listRehearsals(db);
  return new Set(rehearsals.flatMap((rehearsal) => rehearsal.series?.id ?? []));
}

type SeriesOverrides = Parameters<typeof buildRehearsalSeriesInput>[0];

async function createSeries(db: Db, overrides: SeriesOverrides = {}) {
  const before = await seriesIds(db);
  await createRehearsalSeries(db, buildRehearsalSeriesInput({ from: today, ...overrides }), today);
  const created = [...(await seriesIds(db))].find((id) => !before.has(id));
  assert(created !== undefined, "the series has no rehearsals");
  return created;
}

function on<R extends { date: string }>(rehearsals: R[], date: string): R {
  const rehearsal = rehearsals.find((candidate) => candidate.date === date);
  assert(rehearsal, `no rehearsal on ${date}`);
  return rehearsal;
}

async function answersOf(db: Db, userId: string) {
  const rehearsals = await listRehearsals(db);
  return Object.fromEntries(
    rehearsals.map((rehearsal) => [rehearsal.date, answerOf(rehearsal.rsvps, userId)]),
  );
}

describe("auto-yes for a rehearsal series", () => {
  test("answers yes on the open upcoming dates when switched on", async ({ db, insertUser }) => {
    const seriesId = await createSeries(db, {
      weekday: "tue",
      from: "2026-11-10",
      until: "2026-12-08",
    });
    const { id: userId } = await insertUser();
    const rehearsals = await listRehearsals(db);
    const declined = on(rehearsals, "2026-11-24").id;
    await answerRehearsal(db, { rehearsalId: declined, userId, answer: "no" });
    await cancelRehearsal(db, on(rehearsals, "2026-12-01").id);

    const found = await setAutoYes(db, { seriesId, userId, on: true, today });
    const answers = await answersOf(db, userId);

    expect(found).toBe(true);
    expect(answers).toStrictEqual({
      "2026-11-10": null,
      "2026-11-17": "yes",
      "2026-11-24": "no",
      "2026-12-01": null,
      "2026-12-08": "yes",
    });
  });

  test("leaves other series and other members alone", async ({ db, insertUser }) => {
    const tuesdays = await createSeries(db, { weekday: "tue", until: "2026-11-24" });
    await createSeries(db, { weekday: "thu", until: "2026-11-26" });
    const { id: userId } = await insertUser();
    const { id: otherId } = await insertUser();

    await setAutoYes(db, { seriesId: tuesdays, userId, on: true, today });
    const answers = await answersOf(db, userId);
    const otherAnswers = await answersOf(db, otherId);

    expect(answers).toStrictEqual({
      "2026-11-17": "yes",
      "2026-11-19": null,
      "2026-11-24": "yes",
      "2026-11-26": null,
    });
    expect(Object.values(otherAnswers).every((answer) => answer === null)).toBe(true);
  });

  test("answers yes on the dates the top-up adds later", async ({ db, insertUser }) => {
    const seriesId = await createSeries(db, { weekday: "tue" });
    const { id: userId } = await insertUser();
    const { id: otherId } = await insertUser();
    await setAutoYes(db, { seriesId, userId, on: true, today });

    await topUpSeries(db, "2027-01-30");
    const answers = await answersOf(db, userId);
    const otherAnswers = await answersOf(db, otherId);

    expect(answers["2027-04-20"]).toBe("yes");
    expect(Object.values(answers).every((answer) => answer === "yes")).toBe(true);
    expect(otherAnswers["2027-04-20"]).toBeNull();
  });

  test("stops on new dates when switched off and keeps the answers given", async ({
    db,
    insertUser,
  }) => {
    const seriesId = await createSeries(db, { weekday: "tue" });
    const { id: userId } = await insertUser();
    await setAutoYes(db, { seriesId, userId, on: true, today });

    await setAutoYes(db, { seriesId, userId, on: false, today });
    await topUpSeries(db, "2027-01-30");
    const answers = await answersOf(db, userId);

    expect(answers["2026-11-17"]).toBe("yes");
    expect(answers["2027-04-20"]).toBeNull();
  });

  test("carries over to the new weekday when the series moves", async ({ db, insertUser }) => {
    const seriesId = await createSeries(db, { weekday: "tue", until: "2026-12-08" });
    const { id: userId } = await insertUser();
    await setAutoYes(db, { seriesId, userId, on: true, today });
    const rehearsals = await listRehearsals(db);

    const moved = buildRehearsalSeriesInput({ weekday: "thu", until: "2026-12-10" });
    await updateSeriesFrom(db, on(rehearsals, "2026-11-24").id, moved, today);
    const answers = await answersOf(db, userId);

    expect(answers).toStrictEqual({
      "2026-11-17": "yes",
      "2026-11-26": "yes",
      "2026-12-03": "yes",
      "2026-12-10": "yes",
    });
  });

  test("can be switched on twice", async ({ db, insertUser }) => {
    const seriesId = await createSeries(db, { weekday: "tue", until: "2026-11-24" });
    const { id: userId } = await insertUser();

    await setAutoYes(db, { seriesId, userId, on: true, today });
    const found = await setAutoYes(db, { seriesId, userId, on: true, today });
    const rehearsals = await listRehearsals(db);

    expect(found).toBe(true);
    expect(rehearsals.map((rehearsal) => rehearsal.rsvps)).toStrictEqual([
      [{ userId, answer: "yes" }],
      [{ userId, answer: "yes" }],
    ]);
  });

  test("returns false for an unknown series", async ({ db, insertUser }) => {
    const { id: userId } = await insertUser();
    const seriesId = faker.string.uuid();

    const found = await setAutoYes(db, { seriesId, userId, on: true, today });

    expect(found).toBe(false);
  });
});

describe("listing the series for a member", () => {
  test("lists the running series with the member's switch", async ({ db, insertUser }) => {
    const thursdays = buildRehearsalSeriesInput({ weekday: "thu", start: "18:00", end: "20:00" });
    const thursdayId = await createSeries(db, thursdays);
    const tuesdays = buildRehearsalSeriesInput({ weekday: "tue", start: "19:00", end: "22:00" });
    const tuesdayId = await createSeries(db, tuesdays);
    await createSeries(db, { weekday: "wed", from: "2026-11-04", until: "2026-11-11" });
    const { id: userId } = await insertUser();
    const { id: otherId } = await insertUser();
    await setAutoYes(db, { seriesId: tuesdayId, userId, on: true, today });
    await setAutoYes(db, { seriesId: thursdayId, userId: otherId, on: true, today });

    const series = await listSeriesFor(db, userId, today);

    expect(series).toStrictEqual([
      { id: tuesdayId, ...pick(tuesdays), autoYes: true },
      { id: thursdayId, ...pick(thursdays), autoYes: false },
    ]);
  });
});

function pick({ weekday, start, end, place }: ReturnType<typeof buildRehearsalSeriesInput>) {
  return { weekday, start, end, place };
}
