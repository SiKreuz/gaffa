import { toDate } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";

import { effectiveRoles } from "../roles";
import { authSchema, authUserSchema, memberSchema, userSchema } from "../user.types";
import type { Auth, AuthUser, Member, User } from "../user.types";

type UserRow = Pick<
  Scalars<Models.User>,
  | "id"
  | "subject"
  | "email"
  | "name"
  | "crew"
  | "roles"
  | "locale"
  | "deletedAt"
  | "lastLoginAt"
  | "avatarUpdatedAt"
>;
type AuthUserRow = Pick<
  UserRow,
  "id" | "email" | "name" | "crew" | "roles" | "locale" | "avatarUpdatedAt"
>;
type SessionRow = Pick<Scalars<Models.Session>, "id" | "expiresAt">;

export function toUser(row: UserRow): User {
  return userSchema.parse({
    id: row.id,
    email: row.email,
    name: row.name,
    roles: effectiveRoles(row),
    locale: row.locale,
    avatarVersion: row.deletedAt === null ? (row.avatarUpdatedAt?.epochMilliseconds ?? null) : null,
    deleted: row.deletedAt !== null,
    hasAccount: row.subject !== null,
    lastLoginAt: toDate(row.lastLoginAt),
  });
}

export function toMember(row: Pick<UserRow, "id" | "name" | "email" | "avatarUpdatedAt">): Member {
  return memberSchema.parse({
    id: row.id,
    name: row.name || row.email,
    avatarVersion: row.avatarUpdatedAt?.epochMilliseconds ?? null,
  });
}

export function toAuthUser(user: AuthUserRow): AuthUser {
  return authUserSchema.parse({
    id: user.id,
    email: user.email,
    name: user.name,
    roles: effectiveRoles(user),
    locale: user.locale,
    avatarVersion: user.avatarUpdatedAt?.epochMilliseconds ?? null,
  });
}

export function toAuth(user: AuthUserRow, session: SessionRow): Auth {
  return authSchema.parse({
    user: toAuthUser(user),
    session: { id: session.id, expiresAt: toDate(session.expiresAt) },
  });
}
