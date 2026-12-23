import { describe, expect } from "vitest";

import { backlineItemIdSchema, gigIdSchema } from "#lib/ids.js";

import { createDb, newId, ping, positioned } from "./db";
import { test } from "./testing";

const uuidV7 = /^[\da-f]{8}-[\da-f]{4}-7[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/u;

describe("db helpers", () => {
  test("creates UUIDv7 ids", () => {
    const id = newId(gigIdSchema);

    expect(id).toMatch(uuidV7);
  });

  test("numbers rows by their order and links them to the parent", () => {
    const gigId = newId(gigIdSchema);

    const rows = positioned(backlineItemIdSchema, { gigId }, [{ name: "Drumset" }, { name: "PA" }]);

    expect(rows).toMatchObject([
      { gigId, position: 0, name: "Drumset" },
      { gigId, position: 1, name: "PA" },
    ]);
    expect(rows.every((row) => uuidV7.test(row.id))).toBe(true);
  });
});

describe("ping", () => {
  test("resolves when the database answers", async ({ db }) => {
    await expect(ping(db)).resolves.toBeUndefined();
  });

  test("rejects when the database has no schema", async ({ root }) => {
    const empty = createDb(`${root}/empty.db`);

    await expect(ping(empty)).rejects.toThrow(/no such table/u);

    await empty.close();
  });
});
