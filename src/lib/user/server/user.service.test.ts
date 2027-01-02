import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { transaction } from "#lib/server/db.js";
import { test, userClaims } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { changeUser, deleteUser } from "./leaving.service";
import {
  getUser,
  hasMember,
  listCrew,
  listMembers,
  memberIds,
  listUsers,
  upsertUserFromClaims,
  UserChangeRefusedError,
} from "./user.service";

describe("users", () => {
  test("lists the users that are not deleted as members sorted by name", async ({
    db,
    insertUser,
  }) => {
    const admin = await insertUser({ name: "Zora" });
    const member = await insertUser({ name: "Anna" });
    const gone = await insertUser();
    await deleteUser(db, admin.id, gone.id);

    const members = await listMembers(db);

    expect(members).toStrictEqual([
      { id: member.id, name: "Anna", avatarVersion: null },
      { id: admin.id, name: "Zora", avatarVersion: null },
    ]);
  });

  test("lists only the crew that is not deleted, sorted by name", async ({
    db,
    insertUser,
    insertCrew,
  }) => {
    const admin = await insertUser();
    const zora = await insertCrew({ name: "Zora" });
    const anna = await insertCrew({ name: "Anna" });
    const gone = await insertCrew();
    await deleteUser(db, admin.id, gone.id);

    const crew = await listCrew(db);

    expect(crew).toStrictEqual([
      { id: anna.id, name: "Anna", avatarVersion: null },
      { id: zora.id, name: "Zora", avatarVersion: null },
    ]);
  });

  test("leaves the crew out of the band members", async ({ db, insertUser, insertCrew }) => {
    const member = await insertUser();
    const crew = await insertCrew();

    const members = await listMembers(db);
    const known = await transaction(db, async (tx) => ({
      ids: await memberIds(tx, [member.id, crew.id]),
      crew: await hasMember(tx, crew.id),
    }));

    expect(members.map((listed) => listed.id)).toStrictEqual([member.id]);
    expect(known).toStrictEqual({ ids: new Set([member.id]), crew: false });
  });

  test("names a member without a name by their email", async ({ db, insertUser }) => {
    const user = await insertUser({ name: "" });

    const [member] = await listMembers(db);

    expect(member).toStrictEqual({ id: user.id, name: user.email, avatarVersion: null });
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

  test("returns a new user as a viewer DTO", async ({ db, insertUser }) => {
    const { id, email, name } = await insertUser();

    const user = await getUser(db, id);

    assert(user);

    expect(user).toStrictEqual({
      id,
      email,
      name,
      roles: ["viewer"],
      locale: null,
      avatarVersion: null,
      deleted: false,
      hasAccount: true,
      lastLoginAt: user.lastLoginAt,
    });
    expect(user.lastLoginAt).toBeInstanceOf(Date);
  });

  test("returns undefined for an unknown user", async ({ db }) => {
    const user = await getUser(db, fakeId("user"));

    expect(user).toBeUndefined();
  });

  test("makes the configured admin subject an admin", async ({ db }) => {
    const claims = userClaims();

    const { id } = await upsertUserFromClaims(db, claims, claims.sub);
    const user = await getUser(db, id);

    expect(user).toMatchObject({ roles: ["viewer", "admin"] });
  });

  test("does not promote a user whose email matches but whose subject does not", async ({ db }) => {
    const admin = userClaims();
    const intruder = userClaims({ email: admin.email });

    const { id } = await upsertUserFromClaims(db, intruder, admin.sub);
    const user = await getUser(db, id);

    expect(user).toMatchObject({ roles: ["viewer"] });
  });

  test("promotes nobody when no admin subject is configured", async ({ db }) => {
    const { id } = await upsertUserFromClaims(db, userClaims(), "");
    const user = await getUser(db, id);

    expect(user).toMatchObject({ roles: ["viewer"] });
  });

  test("promotes an existing user to admin once the subject is configured", async ({ db }) => {
    const claims = userClaims();
    const { id } = await upsertUserFromClaims(db, claims);

    await upsertUserFromClaims(db, claims, claims.sub);
    const user = await getUser(db, id);

    expect(user).toMatchObject({ roles: ["viewer", "admin"] });
  });

  test("does not demote an admin who is no longer the configured subject", async ({ db }) => {
    const claims = userClaims();
    const { id } = await upsertUserFromClaims(db, claims, claims.sub);

    await upsertUserFromClaims(db, claims, faker.string.uuid());
    const user = await getUser(db, id);

    expect(user).toMatchObject({ roles: ["viewer", "admin"] });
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
        roles: ["viewer"],
        locale: null,
        avatarVersion: null,
        deleted: false,
        hasAccount: true,
        lastLoginAt: users[0]?.lastLoginAt,
      },
      {
        id: zoe.id,
        email: zoe.email,
        name: "Zoe",
        roles: ["viewer"],
        locale: null,
        avatarVersion: null,
        deleted: false,
        hasAccount: true,
        lastLoginAt: users[1]?.lastLoginAt,
      },
    ]);
  });

  test("gives another user several roles", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const other = await insertUser();

    await changeUser(db, admin.id, { id: other.id, crew: false, roles: ["finance", "booking"] });
    const user = await getUser(db, other.id);

    expect(user).toMatchObject({ roles: ["viewer", "booking", "finance"], deleted: false });
  });

  test("makes a user crew without band roles", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const other = await insertUser();

    await changeUser(db, admin.id, { id: other.id, crew: true, roles: ["booking"] });
    const user = await getUser(db, other.id);

    expect(user).toMatchObject({ roles: ["crew"] });
  });

  test("keeps the other roles when the admin subject logs in", async ({ db, insertUser }) => {
    const claims = userClaims();
    const admin = await insertUser();
    const { id } = await upsertUserFromClaims(db, claims);
    await changeUser(db, admin.id, { id, crew: false, roles: ["finance"] });

    await upsertUserFromClaims(db, claims, claims.sub);
    const user = await getUser(db, id);

    expect(user).toMatchObject({ roles: ["viewer", "finance", "admin"] });
  });

  test("refuses changes to oneself", async ({ db, insertUser }) => {
    const admin = await insertUser();

    await expect(
      changeUser(db, admin.id, { id: admin.id, crew: false, roles: [] }),
    ).rejects.toThrow(UserChangeRefusedError);
    await expect(deleteUser(db, admin.id, admin.id)).rejects.toThrow(UserChangeRefusedError);
  });
});

describe("users with unknown ids", () => {
  test("reports whether the user exists", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const other = await insertUser();
    const unknown = fakeId("user");

    const found = [
      await changeUser(db, admin.id, { id: other.id, crew: false, roles: ["booking"] }),
      await changeUser(db, admin.id, { id: unknown, crew: false, roles: ["booking"] }),
    ];

    expect(found).toStrictEqual([true, false]);
  });
});
