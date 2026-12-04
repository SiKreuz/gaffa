import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { listCrew } from "#lib/user/server/user.service.js";

import { createEngineer } from "./engineer.service";

describe("creating a sound engineer from a gig", () => {
  test("creates a crew member without an account", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const name = faker.person.fullName();

    const engineerId = await createEngineer(db, id, { name });

    expect(await listCrew(db)).toStrictEqual([{ id: engineerId, name, avatarVersion: null }]);
  });

  test("returns undefined and creates nobody for an unknown gig", async ({ db }) => {
    const engineerId = await createEngineer(db, fakeId("gig"), {
      name: faker.person.fullName(),
    });

    expect(engineerId).toBeUndefined();
    expect(await listCrew(db)).toStrictEqual([]);
  });
});
