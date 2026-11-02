import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";

import { getUser, setUserLocale } from "./user.service";

describe("user locale", () => {
  test("starts without a saved locale", async ({ db, insertUser }) => {
    const { id } = await insertUser();

    const user = await getUser(db, id);

    expect(user?.locale).toBeNull();
  });

  test("saves the chosen locale", async ({ db, insertUser }) => {
    const { id } = await insertUser();

    await setUserLocale(db, id, "en");
    const user = await getUser(db, id);

    expect(user?.locale).toBe("en");
  });

  test("ignores an unknown user", async ({ db }) => {
    const run = setUserLocale(db, faker.string.uuid(), "en");

    await expect(run).resolves.toBeUndefined();
  });
});
