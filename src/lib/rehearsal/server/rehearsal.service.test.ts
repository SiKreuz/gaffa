import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { buildRehearsalInput, test } from "#lib/server/testing.js";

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
      const id = faker.string.uuid();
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
