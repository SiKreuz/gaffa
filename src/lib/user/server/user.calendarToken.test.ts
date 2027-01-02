import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { deleteUser } from "./leaving.service";
import { findCalendarUser, getCalendarToken, rotateCalendarToken } from "./user.service";

describe("calendar token", () => {
  test("has no token until the user creates one", async ({ db, insertUser }) => {
    const { id } = await insertUser();

    const token = await getCalendarToken(db, id);

    expect(token).toBeUndefined();
  });

  test("creates a token that finds the user", async ({ db, insertUser }) => {
    const { id } = await insertUser();

    const rotated = await rotateCalendarToken(db, id);
    const token = await getCalendarToken(db, id);
    assert(token !== undefined);
    const user = await findCalendarUser(db, token);

    expect(rotated).toBe(true);
    expect(token).toMatch(/^[\w-]{43}$/u);
    expect(user?.id).toBe(id);
  });

  test("replaces the token so the old one stops working", async ({ db, insertUser }) => {
    const { id } = await insertUser();
    await rotateCalendarToken(db, id);
    const old = await getCalendarToken(db, id);
    assert(old !== undefined);

    await rotateCalendarToken(db, id);
    const fresh = await getCalendarToken(db, id);

    expect(fresh).not.toBe(old);
    expect(await findCalendarUser(db, old)).toBeUndefined();
  });

  test("finds no deleted user", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const { id } = await insertUser();
    await rotateCalendarToken(db, id);
    const token = await getCalendarToken(db, id);
    assert(token !== undefined);

    await deleteUser(db, admin.id, id);
    const user = await findCalendarUser(db, token);

    expect(user).toBeUndefined();
  });

  test("finds nobody for an unknown token", async ({ db }) => {
    const user = await findCalendarUser(db, faker.string.alphanumeric(43));

    expect(user).toBeUndefined();
  });

  test("returns false for an unknown user", async ({ db }) => {
    const rotated = await rotateCalendarToken(db, fakeId("user"));

    expect(rotated).toBe(false);
  });
});
