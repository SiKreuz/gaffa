import type { Locale } from "#lib/i18n/locale.js";
import { newId, newToken, transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";
import type { ErrorMessage } from "#lib/server/forms.js";
import { byName } from "#lib/sort.js";

import type { UserChangeInput } from "../user.schema";
import type { Member, User } from "../user.types";
import { toMember, toUser, toUserChangeRow } from "./user.mapper";

export type UserClaims = { sub: string; email: string; name: string };

export class UserChangeRefusedError extends Error {
  override name = "UserChangeRefusedError";
  readonly reason: ErrorMessage = "ownAccount";
}

const isAdminEmail = (email: string, adminEmail: string) =>
  adminEmail !== "" && email.toLowerCase() === adminEmail.toLowerCase();

export function upsertUserFromClaims(db: Db, { sub, email, name }: UserClaims, adminEmail = "") {
  return transaction(db, async (tx) => {
    const promote = isAdminEmail(email, adminEmail) ? { role: "admin" as const } : {};
    const existing = await tx.orm.User.where({ subject: sub }).select("id", "active").first();
    if (existing) {
      await tx.orm.User.where({ id: existing.id }).update({
        email,
        name,
        lastLoginAt: new Date(),
        ...promote,
      });
      return existing;
    }
    const id = newId();
    await tx.orm.User.create({ id, subject: sub, email, name, ...promote });
    return { id, active: 1 };
  });
}

const fields = ["id", "email", "name", "role", "locale", "active", "lastLoginAt"] as const;

export async function getUser(db: Reader, id: string): Promise<User | undefined> {
  const user = await db.orm.User.where({ id })
    .select(...fields)
    .first();
  return user ? toUser(user) : undefined;
}

export async function listUsers(db: Reader): Promise<User[]> {
  const users = await db.orm.User.select(...fields).all();
  return users.map((user) => toUser(user)).toSorted(byName);
}

export async function listMembers(db: Reader): Promise<Member[]> {
  const users = await db.orm.User.where({ active: 1 }).select("id", "name", "email").all();
  return users.map((user) => toMember(user)).toSorted(byName);
}

export async function getCalendarToken(db: Reader, id: string): Promise<string | undefined> {
  const user = await db.orm.User.where({ id }).select("calendarToken").first();
  return user?.calendarToken ?? undefined;
}

export async function setUserLocale(db: Db, id: string, locale: Locale): Promise<void> {
  await transaction(db, (tx) => tx.orm.User.where({ id }).update({ locale }));
}

export function rotateCalendarToken(db: Db, id: string): Promise<boolean> {
  return transaction(
    db,
    async (tx) => (await tx.orm.User.where({ id }).update({ calendarToken: newToken() })) !== null,
  );
}

export async function findCalendarUser(db: Reader, token: string): Promise<User | undefined> {
  const user = await db.orm.User.where({ calendarToken: token, active: 1 })
    .select(...fields)
    .first();
  return user ? toUser(user) : undefined;
}

function refuseSelf(actorId: string, id: string) {
  if (actorId === id) {
    throw new UserChangeRefusedError("Refused to change the own account");
  }
}

export function changeUser(
  db: Db,
  actorId: string,
  { id, ...change }: UserChangeInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    refuseSelf(actorId, id);
    const user = await tx.orm.User.where({ id }).update(toUserChangeRow(change));
    if (user === null) {
      return false;
    }
    if (change.active === false) {
      await tx.orm.Session.where({ userId: id }).deleteAll();
    }
    return true;
  });
}

export function deleteUser(db: Db, actorId: string, id: string): Promise<void> {
  return transaction(db, async (tx) => {
    refuseSelf(actorId, id);
    await tx.orm.User.where({ id }).delete();
  });
}
