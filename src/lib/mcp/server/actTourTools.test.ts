import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { getAct } from "#lib/act/server/act.service.js";
import { actIdSchema, tourIdSchema } from "#lib/ids.js";
import { insertAct } from "#lib/server/actTesting.js";
import type { Db } from "#lib/server/db.js";
import { callAs, createdId } from "#lib/server/mcpTesting.js";
import { test } from "#lib/server/testing.js";
import { getTour } from "#lib/tour/server/tour.service.js";

const call = (db: Db, name: string, args: object) => callAs(db, ["booking"], name, args);

describe("band tools", () => {
  test("creates a band and changes only the given fields", async ({ db }) => {
    const name = faker.music.artist();
    const created = await call(db, "create_act", { name, city: faker.location.city() });
    assert(created.ok);
    const id = createdId(actIdSchema, created.data);
    const notes = faker.lorem.sentence();

    await call(db, "update_act", { id, notes });

    expect(await getAct(db, id)).toMatchObject({ name, notes });
  });

  test("refuses a band name that exists", async ({ db }) => {
    const { name } = await insertAct(db);

    const created = await call(db, "create_act", { name });

    assert(!created.ok);

    expect(created.error).toContain("find_acts");
  });
});

describe("tour tools", () => {
  test("creates and renames a tour", async ({ db }) => {
    const created = await call(db, "create_tour", { name: faker.word.words(2) });
    assert(created.ok);
    const id = createdId(tourIdSchema, created.data);
    const name = faker.word.words(3);

    await call(db, "rename_tour", { id, name });

    expect((await getTour(db, id))?.name).toBe(name);
  });
});
