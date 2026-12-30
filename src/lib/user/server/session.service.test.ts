import { describe, expect } from "vitest";

import { now, toDate } from "#lib/server/clock.js";
import { test } from "#lib/server/testing.js";

import {
  createSession,
  invalidateSession,
  pruneSessions,
  validateSession,
} from "./session.service";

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
      session: { id, expiresAt: toDate(expiresAt) },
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
    const later = now().add({ milliseconds: 31 * day });

    expect(await validateSession(db, token, later)).toBeNull();
    expect(await db.orm.Session.where({ userId: user.id }).first()).toBeNull();
  });

  test("ends a session 30 days after login however often it is used", async ({
    db,
    insertUser,
  }) => {
    const user = await insertUser();
    const login = now();
    const { token, expiresAt } = await createSession(db, user.id, login);

    const used = await validateSession(db, token, login.add({ milliseconds: 20 * day }));
    const after = await validateSession(db, token, login.add({ milliseconds: 30 * day }));

    expect(used?.session.expiresAt).toStrictEqual(toDate(expiresAt));
    expect(after).toBeNull();
  });

  test("invalidates a session", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { id, token } = await createSession(db, user.id);
    await invalidateSession(db, id);

    expect(await validateSession(db, token)).toBeNull();
  });

  test("replaces the session the browser had and keeps the other devices", async ({
    db,
    insertUser,
  }) => {
    const user = await insertUser();
    const browser = await createSession(db, user.id);
    const phone = await createSession(db, user.id);

    const { token } = await createSession(db, user.id, now(), browser.id);

    expect(await validateSession(db, browser.token)).toBeNull();
    expect(await validateSession(db, phone.token)).not.toBeNull();
    expect(await validateSession(db, token)).not.toBeNull();
  });

  test("prunes only expired sessions", async ({ db, insertUser }) => {
    const user = await insertUser();
    const at = now();
    await createSession(db, user.id, at.subtract({ milliseconds: 30 * day }));
    const live = await createSession(db, user.id, at.subtract({ milliseconds: 29 * day }));

    await pruneSessions(db, at);

    const left = await db.orm.Session.where({ userId: user.id }).all();

    expect(left.map(({ id }) => id)).toStrictEqual([live.id]);
  });
});
