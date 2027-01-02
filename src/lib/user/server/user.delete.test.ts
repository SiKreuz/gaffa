import { describe, expect } from "vitest";

import { listConnections } from "#lib/oauth/server/connection.service.js";
import { connectedClient } from "#lib/server/oauthTesting.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { changeUser, deleteUser } from "./leaving.service";
import { createSession, validateSession } from "./session.service";
import {
  getAuthUser,
  getUser,
  listMembers,
  listUsers,
  restoreUser,
  upsertUserFromClaims,
} from "./user.service";

describe("deleting and restoring users", () => {
  test("keeps a deleted user listed as deleted but drops them from the members", async ({
    db,
    insertUser,
  }) => {
    const admin = await insertUser();
    const other = await insertUser();

    await deleteUser(db, admin.id, other.id);
    const user = await getUser(db, other.id);
    const users = await listUsers(db);
    const members = await listMembers(db);

    expect(user).toMatchObject({ deleted: true });
    expect(users).toHaveLength(2);
    expect(members.map(({ id }) => id)).toStrictEqual([admin.id]);
  });

  test("finds no signed-in user for a deleted account", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const other = await insertUser();

    await deleteUser(db, admin.id, other.id);
    const found = await getAuthUser(db, other.id);

    expect(found).toBeUndefined();
  });

  test("deleting a user ends their Claude connections", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const other = await insertUser();
    await connectedClient(db, other.id);

    await deleteUser(db, admin.id, other.id);
    const connections = await listConnections(db, other.id);

    expect(connections).toStrictEqual([]);
  });

  test("deleting a user ends their sessions", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const other = await insertUser();
    const { token } = await createSession(db, other.id);

    await deleteUser(db, admin.id, other.id);
    const auth = await validateSession(db, token);

    expect(auth).toBeNull();
  });

  test("keeps a deleted user locked out when they sign in again", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const other = await insertUser();
    await deleteUser(db, admin.id, other.id);

    const login = await upsertUserFromClaims(db, other);
    const users = await listUsers(db);

    expect(login).toStrictEqual({ id: other.id, deleted: true });
    expect(users).toHaveLength(2);
  });

  test("deletes a user idempotently", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const other = await insertUser();
    await deleteUser(db, admin.id, other.id);

    await deleteUser(db, admin.id, other.id);
    const user = await getUser(db, other.id);

    expect(user).toMatchObject({ deleted: true });
  });

  test("does not change the role of a deleted user", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const other = await insertUser();
    await deleteUser(db, admin.id, other.id);

    const found = await changeUser(db, admin.id, { id: other.id, crew: false, roles: ["booking"] });
    const user = await getUser(db, other.id);

    expect(found).toBe(false);
    expect(user).toMatchObject({ roles: ["viewer"] });
  });

  test("restores a deleted user", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const other = await insertUser();
    await deleteUser(db, admin.id, other.id);

    const found = await restoreUser(db, other.id);
    const login = await upsertUserFromClaims(db, other);
    const members = await listMembers(db);

    expect(found).toBe(true);
    expect(login).toStrictEqual({ id: other.id, deleted: false });
    expect(members).toHaveLength(2);
  });

  test("reports whether the restored user exists", async ({ db, insertUser }) => {
    const user = await insertUser();

    const found = [await restoreUser(db, user.id), await restoreUser(db, fakeId("user"))];

    expect(found).toStrictEqual([true, false]);
  });
});
