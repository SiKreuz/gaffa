import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import { actIdSchema } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import { test } from "#lib/server/testing.js";

import { getAct, listActs } from "./act.service";

describe("acts from the line-up migration", () => {
  const hexId = faker.string.hexadecimal({ length: 32, casing: "lower", prefix: "" });

  test("are listed and read with their 32-digit hex id", async ({ db }) => {
    const name = faker.music.artist();
    await transaction(db, (tx) => tx.orm.Act.create({ id: hexId, name }));

    const acts = await listActs(db);
    const act = await getAct(db, actIdSchema.parse(hexId));

    expect(acts).toStrictEqual([{ id: hexId, name, city: "" }]);
    expect(act?.id).toBe(hexId);
  });
});
