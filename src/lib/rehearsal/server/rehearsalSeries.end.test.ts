import { assert, describe, expect } from "vitest";

import type { RehearsalId } from "#lib/ids.js";
import { toDay } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { buildRehearsalInput, buildRehearsalSeriesInput } from "#lib/testing/rehearsalFixtures.js";

import { listRehearsals, updateRehearsal } from "./rehearsal.service";
import {
  createRehearsalSeries,
  endSeries,
  topUpSeries,
  updateSeriesFrom,
} from "./rehearsalSeries.service";

const today = "2026-11-14";
const day = toDay(today);

async function tuesdayIdOn(db: Db, date: string): Promise<RehearsalId> {
  const rehearsals = await listRehearsals(db);
  const rehearsal = rehearsals.find((candidate) => candidate.date === date);
  assert(rehearsal, `no rehearsal on ${date}`);
  return rehearsal.id;
}

async function dates(db: Db) {
  const rehearsals = await listRehearsals(db);
  return rehearsals.map(({ date }) => date);
}

describe("ending a rehearsal series", () => {
  test("removes that date and all later ones and keeps earlier ones", async ({ db }) => {
    await createRehearsalSeries(db, buildRehearsalSeriesInput({ from: "2026-11-01" }), day);

    await endSeries(db, await tuesdayIdOn(db, "2026-11-17"));
    const left = await dates(db);

    expect(left).toStrictEqual(["2026-11-03", "2026-11-10"]);
  });

  test("ends the series the day before", async ({ db }) => {
    await createRehearsalSeries(db, buildRehearsalSeriesInput({ from: today }), day);

    await endSeries(db, await tuesdayIdOn(db, "2026-11-24"));
    const [first] = await listRehearsals(db);

    expect(first?.series?.until).toBe("2026-11-23");
  });

  test("brings back no date when topped up later", async ({ db }) => {
    await createRehearsalSeries(db, buildRehearsalSeriesInput({ from: today }), day);

    await endSeries(db, await tuesdayIdOn(db, "2026-11-24"));
    await topUpSeries(db, toDay("2026-12-30"));
    const left = await dates(db);

    expect(left).toStrictEqual(["2026-11-17"]);
  });

  test("fills the removed dates again when the series is extended later", async ({ db }) => {
    await createRehearsalSeries(db, buildRehearsalSeriesInput({ from: today }), day);
    const before = await dates(db);

    await endSeries(db, await tuesdayIdOn(db, "2026-12-08"));
    await updateSeriesFrom(
      db,
      await tuesdayIdOn(db, "2026-11-24"),
      buildRehearsalSeriesInput({ weekday: "tue", until: null }),
      day,
    );
    const after = await dates(db);

    expect(after).toStrictEqual(before);
  });

  test("also removes later rehearsals that were changed on their own", async ({ db }) => {
    await createRehearsalSeries(
      db,
      buildRehearsalSeriesInput({ from: today, until: "2026-12-01" }),
      day,
    );
    const ownId = await tuesdayIdOn(db, "2026-12-01");
    await updateRehearsal(db, ownId, buildRehearsalInput({ date: "2026-12-02" }));

    await endSeries(db, await tuesdayIdOn(db, "2026-11-24"));
    const left = await dates(db);

    expect(left).toStrictEqual(["2026-11-17"]);
  });

  test("does nothing the second time", async ({ db }) => {
    await createRehearsalSeries(db, buildRehearsalSeriesInput({ from: today }), day);
    const id = await tuesdayIdOn(db, "2026-11-24");

    await endSeries(db, id);
    await endSeries(db, id);
    const left = await dates(db);

    expect(left).toStrictEqual(["2026-11-17"]);
  });

  test("does nothing for an unknown or single rehearsal", async ({ db, insertRehearsal }) => {
    const { id } = await insertRehearsal();

    await endSeries(db, id);
    await endSeries(db, fakeId("rehearsal"));
    const left = await listRehearsals(db);

    expect(left.map((rehearsal) => rehearsal.id)).toStrictEqual([id]);
  });
});
