import { sessionIdSchema } from "#lib/ids.js";
import type { SessionId, UserId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { hashToken, newToken, transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import type { Auth } from "../user.types";
import { toAuth } from "./user.mapper";

const lifetime = 30 * 24 * 60 * 60 * 1000;

function sessionIdOf(token: string): SessionId {
  return sessionIdSchema.parse(hashToken(token));
}

export function createSession(db: Db, userId: UserId, at = now(), replaced?: SessionId) {
  const token = newToken();
  const expiresAt = at.add({ milliseconds: lifetime });
  const id = sessionIdOf(token);
  return transaction(db, async (tx) => {
    if (replaced !== undefined) {
      await tx.orm.Session.where({ id: replaced }).deleteFirst();
    }
    await tx.orm.Session.create({ id, userId, expiresAt });
    return { id, token, expiresAt };
  });
}

export async function validateSession(db: Db, token: string, at = now()): Promise<Auth | null> {
  const id = sessionIdOf(token);
  const found = await db.orm.Session.where({ id })
    .include("user", (user) =>
      user.select("id", "email", "name", "crew", "roles", "locale", "avatarUpdatedAt"),
    )
    .first();
  if (!found) {
    return null;
  }
  const { user, ...session } = found;
  if (user === null || Temporal.Instant.compare(at, session.expiresAt) >= 0) {
    await invalidateSession(db, id);
    return null;
  }
  return toAuth(user, session);
}

export async function invalidateSession(db: Db, id: SessionId) {
  await transaction(db, (tx) => tx.orm.Session.where({ id }).deleteFirst());
}

export async function pruneSessions(db: Db, at = now()): Promise<void> {
  await transaction(db, async (tx) => {
    await tx.orm.Session.where((session) => session.expiresAt.lte(at)).deleteAll();
  });
}
