import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";

import { createSession, invalidateSession, validateSession } from "./session.service";

const day = 24 * 60 * 60 * 1000;

describe("sessions", () => {
  test("validates a fresh session and returns its user as a DTO", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { id, token, expiresAt } = await createSession(db, user.id);

    const auth = await validateSession(db, token);

    expect(auth).toStrictEqual({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        roles: ["viewer"],
        locale: null,
        avatarVersion: null,
      },
      session: { id, expiresAt },
    });
  });

  test("rejects unknown tokens", async ({ db, insertUser }) => {
    const user = await insertUser();
    await createSession(db, user.id);
    expect(await validateSession(db, "not-a-token")).toBeNull();
  });

  test("does not store the token itself", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { token } = await createSession(db, user.id);
    expect(await db.orm.Session.where({ id: token }).first()).toBeNull();
  });

  test("rejects and removes expired sessions", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { token } = await createSession(db, user.id);
    const later = new Date(Date.now() + 31 * day);
    expect(await validateSession(db, token, later)).toBeNull();
    expect(await db.orm.Session.where({ userId: user.id }).first()).toBeNull();
  });

  test("ends a session 30 days after login however often it is used", async ({
    db,
    insertUser,
  }) => {
    const user = await insertUser();
    const login = new Date();
    const { token, expiresAt } = await createSession(db, user.id, login);

    const used = await validateSession(db, token, new Date(login.getTime() + 20 * day));
    const after = await validateSession(db, token, new Date(login.getTime() + 30 * day));

    expect(used?.session.expiresAt).toStrictEqual(expiresAt);
    expect(after).toBeNull();
  });

  test("invalidates a session", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { id, token } = await createSession(db, user.id);
    await invalidateSession(db, id);
    expect(await validateSession(db, token)).toBeNull();
  });
});
