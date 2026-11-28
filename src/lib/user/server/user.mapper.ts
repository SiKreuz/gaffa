import type { Models, Scalars } from "#lib/server/db.js";

import { authSchema, memberSchema, userSchema } from "../user.types";
import type { Auth, Member, User } from "../user.types";

type UserRow = Pick<
  Scalars<Models.User>,
  | "id"
  | "subject"
  | "email"
  | "name"
  | "role"
  | "locale"
  | "deletedAt"
  | "lastLoginAt"
  | "avatarUpdatedAt"
>;
type AuthUserRow = Pick<UserRow, "id" | "email" | "name" | "role" | "locale" | "avatarUpdatedAt">;
type SessionRow = Pick<Scalars<Models.Session>, "id" | "expiresAt">;

export function toUser(row: UserRow): User {
  return userSchema.parse({
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    locale: row.locale,
    avatarVersion: row.deletedAt === null ? (row.avatarUpdatedAt?.getTime() ?? null) : null,
    deleted: row.deletedAt !== null,
    hasAccount: row.subject !== null,
    lastLoginAt: row.lastLoginAt,
  });
}

export function toMember(row: Pick<UserRow, "id" | "name" | "email" | "avatarUpdatedAt">): Member {
  return memberSchema.parse({
    id: row.id,
    name: row.name || row.email,
    avatarVersion: row.avatarUpdatedAt?.getTime() ?? null,
  });
}

export function toAuth(user: AuthUserRow, session: SessionRow): Auth {
  return authSchema.parse({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      locale: user.locale,
      avatarVersion: user.avatarUpdatedAt?.getTime() ?? null,
    },
    session: { id: session.id, expiresAt: session.expiresAt },
  });
}
