import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { buildRehearsalInput } from "#lib/testing/rehearsalFixtures.js";

import {
  cancelRehearsal,
  deleteRehearsal,
  listRehearsals,
  reinstateRehearsal,
  updateRehearsal,
} from "./rehearsal.service";

describe("rehearsal service", () => {
  test("lists a created rehearsal as not cancelled", async ({ db, insertRehearsal }) => {
    const { id, ...input } = await insertRehearsal();

    const rehearsals = await listRehearsals(db);

    expect(rehearsals).toStrictEqual([
      { id, ...input, cancelled: false, series: null, detached: false, rsvps: [] },
    ]);
  });

  test("updates a rehearsal", async ({ db, insertRehearsal }) => {
    const { id } = await insertRehearsal();
    const input = buildRehearsalInput();

    const found = await updateRehearsal(db, id, input);
    const rehearsals = await listRehearsals(db);

    expect(found).toBe(true);
    expect(rehearsals).toStrictEqual([
      { id, ...input, cancelled: false, series: null, detached: false, rsvps: [] },
    ]);
  });

  test.for([
    { name: "turns a single evening into several days", from: null, to: "2026-11-15" },
    { name: "turns several days back into one", from: "2026-11-15", to: null },
  ])("$name", async ({ from, to }, { db, insertRehearsal }) => {
    const { id } = await insertRehearsal({ date: "2026-11-13", endDate: from });
    const input = buildRehearsalInput({ date: "2026-11-13", endDate: to });

    await updateRehearsal(db, id, input);
    const [rehearsal] = await listRehearsals(db);

    expect(rehearsal?.endDate).toBe(to);
  });

  test("keeps the end date of a rehearsal over several days", async ({ db, insertRehearsal }) => {
    const { id } = await insertRehearsal({
      date: "2026-11-13",
      endDate: "2026-11-15",
      start: "18:00",
      end: "16:00",
    });

    const [rehearsal] = await listRehearsals(db);

    expect(rehearsal).toMatchObject({ id, date: "2026-11-13", endDate: "2026-11-15" });
  });

  test("cancels and reinstates a rehearsal", async ({ db, insertRehearsal }) => {
    const { id } = await insertRehearsal();

    await cancelRehearsal(db, id);
    const [cancelled] = await listRehearsals(db);
    await reinstateRehearsal(db, id);
    const [reinstated] = await listRehearsals(db);

    expect(cancelled?.cancelled).toBe(true);
    expect(reinstated?.cancelled).toBe(false);
  });

  test("hides a deleted rehearsal and deletes it again without error", async ({
    db,
    insertRehearsal,
  }) => {
    const { id } = await insertRehearsal();

    await deleteRehearsal(db, id);
    await deleteRehearsal(db, id);
    const rehearsals = await listRehearsals(db);

    expect(rehearsals).toStrictEqual([]);
  });

  test.for(["update", "cancel", "reinstate"] as const)(
    "returns false when asked to %s an unknown rehearsal",
    async (action, { db }) => {
      const id = fakeId("rehearsal");
      const run = {
        update: () => updateRehearsal(db, id, buildRehearsalInput()),
        cancel: () => cancelRehearsal(db, id),
        reinstate: () => reinstateRehearsal(db, id),
      }[action];

      const found = await run();

      expect(found).toBe(false);
    },
  );

  test("returns false when asked to update a deleted rehearsal", async ({
    db,
    insertRehearsal,
  }) => {
    const { id } = await insertRehearsal();
    await deleteRehearsal(db, id);

    const found = await updateRehearsal(db, id, buildRehearsalInput());

    expect(found).toBe(false);
  });
});
