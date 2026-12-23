import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { getGig, updateTimetable } from "#lib/gig/server/gig.service.js";
import type { Db } from "#lib/server/db.js";
import { callAs } from "#lib/server/mcpTesting.js";
import { test } from "#lib/server/testing.js";

const call = (db: Db, args: object) => callAs(db, ["booking"], "set_timetable", args);

describe("set_timetable", () => {
  test("replaces the timetable", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateTimetable(db, id, [
      { kind: "doors", start: "19:00", end: "", label: "", fixed: false },
    ]);
    const label = faker.lorem.words();

    const saved = await call(db, {
      gigId: id,
      entries: [
        { kind: "getin", start: "16:00", fixed: true },
        { kind: "show", start: "21:00", end: "22:30", label },
      ],
    });

    assert(saved.ok);

    expect(
      (await getGig(db, id))?.timetable.map(({ kind, start, end, label: text, fixed }) => ({
        kind,
        start,
        end,
        label: text,
        fixed,
      })),
    ).toStrictEqual([
      { kind: "getin", start: "16:00", end: "", label: "", fixed: true },
      { kind: "show", start: "21:00", end: "22:30", label, fixed: false },
    ]);
  });

  test("stores the entries sorted by start time", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const saved = await call(db, {
      gigId: id,
      entries: [
        { kind: "teardown", start: "00:30" },
        { kind: "show", start: "21:00" },
        { kind: "getin", start: "16:00" },
      ],
    });

    assert(saved.ok);

    expect((await getGig(db, id))?.timetable.map(({ kind }) => kind)).toStrictEqual([
      "getin",
      "show",
      "teardown",
    ]);
  });

  test("refuses a time that doesn't exist", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const saved = await call(db, { gigId: id, entries: [{ kind: "show", start: "25:00" }] });

    expect(saved.ok).toBe(false);
  });

  test("refuses a viewer", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const saved = await callAs(db, [], "set_timetable", { gigId: id, entries: [] });

    expect(saved.ok).toBe(false);
  });
});
