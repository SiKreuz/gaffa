import type { Models, Scalars } from "#lib/server/db.js";

import { authSchema, memberSchema, userSchema } from "../user.types";
import type { Auth, Member, User } from "../user.types";

type UserRow = Pick<
  Scalars<Models.User>,
  "id" | "email" | "name" | "role" | "locale" | "deletedAt" | "lastLoginAt"
>;
type AuthUserRow = Pick<UserRow, "id" | "email" | "name" | "role" | "locale">;
type SessionRow = Pick<Scalars<Models.Session>, "id" | "expiresAt">;

export function toUser(row: UserRow): User {
  return userSchema.parse({
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    locale: row.locale,
    deleted: row.deletedAt !== null,
    lastLoginAt: row.lastLoginAt,
  });
}

export function toMember(row: Pick<UserRow, "id" | "name" | "email">): Member {
  return memberSchema.parse({ id: row.id, name: row.name || row.email });
}

export function toAuth(user: AuthUserRow, session: SessionRow): Auth {
  return authSchema.parse({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      locale: user.locale,
    },
    session: { id: session.id, expiresAt: session.expiresAt },
  });
}
