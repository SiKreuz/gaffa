import { faker } from "@faker-js/faker";
import { assert, describe, expect } from "vitest";

import { test, userClaims } from "#lib/server/testing.js";

import { createSession, validateSession } from "./session.service";
import {
  changeUser,
  deleteUser,
  getUser,
  listMembers,
  listUsers,
  upsertUserFromClaims,
  UserChangeRefusedError,
} from "./user.service";

describe("users", () => {
  test("lists the active users as members sorted by name", async ({ db, insertUser }) => {
    const admin = await insertUser({ name: "Zora" });
    const member = await insertUser({ name: "Anna" });
    const gone = await insertUser();
    await changeUser(db, admin.id, { id: gone.id, active: false });

    const members = await listMembers(db);

    expect(members).toStrictEqual([
      { id: member.id, name: "Anna" },
      { id: admin.id, name: "Zora" },
    ]);
  });

  test("names a member without a name by their email", async ({ db, insertUser }) => {
    const user = await insertUser({ name: "" });

    const [member] = await listMembers(db);

    expect(member).toStrictEqual({ id: user.id, name: user.email });
  });

  test("creates a user on first login and updates it on the next", async ({ db }) => {
    const first = userClaims();
    const { id } = await upsertUserFromClaims(db, first);
    const { email, name } = userClaims();
    const again = await upsertUserFromClaims(db, { sub: first.sub, email, name });
    const user = await getUser(db, id);

    expect(again.id).toBe(id);
    expect(user).toMatchObject({ email, name });
  });

  test("keeps users with different subjects apart", async ({ db }) => {
    const a = await upsertUserFromClaims(db, userClaims());
    const b = await upsertUserFromClaims(db, userClaims());

    expect(a.id).not.toBe(b.id);
  });

  test("returns a new user as an active viewer DTO", async ({ db, insertUser }) => {
    const { id, email, name } = await insertUser();

    const user = await getUser(db, id);

    assert(user);
    expect(user).toStrictEqual({
      id,
      email,
      name,
      role: "viewer",
      locale: null,
      active: true,
      lastLoginAt: user.lastLoginAt,
    });
    expect(user.lastLoginAt).toBeInstanceOf(Date);
  });

  test("returns undefined for an unknown user", async ({ db }) => {
    const user = await getUser(db, faker.string.uuid());

    expect(user).toBeUndefined();
  });

  test("makes the configured admin subject an admin", async ({ db }) => {
    const claims = userClaims();

    const { id } = await upsertUserFromClaims(db, claims, claims.sub);
    const user = await getUser(db, id);

    expect(user).toMatchObject({ role: "admin" });
  });

  test("does not promote a user whose email matches but whose subject does not", async ({ db }) => {
    const admin = userClaims();
    const intruder = userClaims({ email: admin.email });

    const { id } = await upsertUserFromClaims(db, intruder, admin.sub);
    const user = await getUser(db, id);

    expect(user).toMatchObject({ role: "viewer" });
  });

  test("promotes nobody when no admin subject is configured", async ({ db }) => {
    const { id } = await upsertUserFromClaims(db, userClaims(), "");
    const user = await getUser(db, id);

    expect(user).toMatchObject({ role: "viewer" });
  });

  test("promotes an existing user to admin once the subject is configured", async ({ db }) => {
    const claims = userClaims();
    const { id } = await upsertUserFromClaims(db, claims);

    await upsertUserFromClaims(db, claims, claims.sub);
    const user = await getUser(db, id);

    expect(user).toMatchObject({ role: "admin" });
  });

  test("does not demote an admin who is no longer the configured subject", async ({ db }) => {
    const claims = userClaims();
    const { id } = await upsertUserFromClaims(db, claims, claims.sub);

    await upsertUserFromClaims(db, claims, faker.string.uuid());
    const user = await getUser(db, id);

    expect(user).toMatchObject({ role: "admin" });
  });

  test("lists users by name as DTOs", async ({ db, insertUser }) => {
    const zoe = await insertUser({ name: "Zoe" });
    const anna = await insertUser({ name: "anna" });

    const users = await listUsers(db);

    expect(users).toStrictEqual([
      {
        id: anna.id,
        email: anna.email,
        name: "anna",
        role: "viewer",
        locale: null,
        active: true,
        lastLoginAt: users[0]?.lastLoginAt,
      },
      {
        id: zoe.id,
        email: zoe.email,
        name: "Zoe",
        role: "viewer",
        locale: null,
        active: true,
        lastLoginAt: users[1]?.lastLoginAt,
      },
    ]);
  });

  test("changes another user's role", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const other = await insertUser();

    await changeUser(db, admin.id, { id: other.id, role: "editor" });
    const user = await getUser(db, other.id);

    expect(user).toMatchObject({ role: "editor", active: true });
  });

  test("refuses changes to oneself", async ({ db, insertUser }) => {
    const admin = await insertUser();

    await expect(changeUser(db, admin.id, { id: admin.id, role: "viewer" })).rejects.toThrow(
      UserChangeRefusedError,
    );
    await expect(deleteUser(db, admin.id, admin.id)).rejects.toThrow(UserChangeRefusedError);
  });

  test("deactivating a user ends their sessions", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const other = await insertUser();
    const { token } = await createSession(db, other.id);

    await changeUser(db, admin.id, { id: other.id, active: false });
    const auth = await validateSession(db, token);
    const login = await upsertUserFromClaims(db, other);

    expect(auth).toBeNull();
    expect(login).toMatchObject({ active: 0 });
  });

  test("reactivates a user", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const other = await insertUser();
    await changeUser(db, admin.id, { id: other.id, active: false });

    await changeUser(db, admin.id, { id: other.id, active: true });
    const user = await getUser(db, other.id);

    expect(user).toMatchObject({ active: true });
  });

  test("deletes another user", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const other = await insertUser();

    await deleteUser(db, admin.id, other.id);
    const user = await getUser(db, other.id);

    expect(user).toBeUndefined();
  });
});

describe("users with unknown ids", () => {
  test("reports whether the user exists", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const other = await insertUser();
    const unknown = faker.string.uuid();

    const found = [
      await changeUser(db, admin.id, { id: other.id, role: "editor" }),
      await changeUser(db, admin.id, { id: unknown, role: "editor" }),
    ];

    expect(found).toStrictEqual([true, false]);
  });
});
