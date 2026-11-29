import { or } from "@prisma/orm-sqlite/orm-client";

import { roles } from "#lib/enums.js";
import type { Locale } from "#lib/i18n/locale.js";
import { userIdSchema } from "#lib/ids.js";
import type { UserId } from "#lib/ids.js";
import { newId, newToken, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import type { ErrorMessage } from "#lib/server/forms.js";
import { byName } from "#lib/sort.js";

import type { CrewInput, UserChangeInput } from "../user.schema";
import type { Member, User } from "../user.types";
import { toMember, toUser } from "./user.mapper";

export type UserClaims = { sub: string; email: string; name: string };

export class UserChangeRefusedError extends Error {
  override name = "UserChangeRefusedError";
  readonly reason: ErrorMessage;

  constructor(reason: ErrorMessage) {
    super(`Refused user change: ${reason}`);
    this.reason = reason;
  }
}

function withDeleted(db: Reader) {
  return db.orm.User.where((user) => or(user.deletedAt.isNull(), user.deletedAt.isNotNull()));
}

const isAdminSubject = (sub: string, adminSubject: string) =>
  adminSubject !== "" && sub === adminSubject;

export function upsertUserFromClaims(db: Db, { sub, email, name }: UserClaims, adminSubject = "") {
  return transaction(db, async (tx) => {
    const promote = isAdminSubject(sub, adminSubject) ? { role: "admin" as const } : {};
    const existing = await withDeleted(tx)
      .where({ subject: sub })
      .select("id", "deletedAt")
      .first();
    if (existing?.deletedAt) {
      return { id: userIdSchema.parse(existing.id), deleted: true };
    }
    if (existing) {
      await tx.orm.User.where({ id: existing.id }).update({
        email,
        name,
        lastLoginAt: new Date(),
        ...promote,
      });
      return { id: userIdSchema.parse(existing.id), deleted: false };
    }
    const id = newId(userIdSchema);
    await tx.orm.User.create({ id, subject: sub, email, name, ...promote });
    return { id, deleted: false };
  });
}

export async function insertCrewWithoutAccount(tx: Tx, { name }: CrewInput): Promise<UserId> {
  const id = newId(userIdSchema);
  await tx.orm.User.create({ id, subject: null, name, role: "crew" });
  return id;
}

const fields = [
  "id",
  "subject",
  "email",
  "name",
  "role",
  "locale",
  "deletedAt",
  "lastLoginAt",
  "avatarUpdatedAt",
] as const;

export async function getUser(db: Reader, id: UserId): Promise<User | undefined> {
  const user = await withDeleted(db)
    .where({ id })
    .select(...fields)
    .first();
  return user ? toUser(user) : undefined;
}

export async function userNames(db: Reader, ids: readonly UserId[]): Promise<Map<UserId, string>> {
  if (ids.length === 0) {
    return new Map();
  }
  const users = await withDeleted(db)
    .where((user) => user.id.in([...new Set(ids)]))
    .select("id", "name")
    .all();
  return new Map(users.map((user) => [userIdSchema.parse(user.id), user.name]));
}

export async function listUsers(db: Reader): Promise<User[]> {
  const users = await withDeleted(db)
    .where((user) => or(user.deletedAt.isNull(), user.subject.isNotNull()))
    .select(...fields)
    .all();
  return users.map((user) => toUser(user)).toSorted(byName);
}

const bandRoles = roles.filter((role) => role !== "crew");

function bandMembers(db: Reader) {
  return db.orm.User.where((user) => user.role.in(bandRoles));
}

export async function listMembers(db: Reader): Promise<Member[]> {
  const users = await bandMembers(db).select("id", "name", "email", "avatarUpdatedAt").all();
  return users.map((user) => toMember(user)).toSorted(byName);
}

export async function listCrew(db: Reader): Promise<Member[]> {
  const users = await db.orm.User.where({ role: "crew" })
    .select("id", "name", "email", "avatarUpdatedAt")
    .all();
  return users.map((user) => toMember(user)).toSorted(byName);
}

export async function listPeople(db: Reader): Promise<Member[]> {
  const [members, crew] = await Promise.all([listMembers(db), listCrew(db)]);
  return [...members, ...crew].toSorted(byName);
}

export async function isCrew(tx: Tx, id: UserId): Promise<boolean> {
  return (await tx.orm.User.where({ id, role: "crew" }).select("id").first()) !== null;
}

export async function memberIds(tx: Tx, ids: readonly UserId[]): Promise<Set<UserId>> {
  const users = await bandMembers(tx)
    .where((user) => user.id.in([...ids]))
    .select("id")
    .all();
  return new Set(users.map((user) => userIdSchema.parse(user.id)));
}

export async function removedMemberNames(
  db: Reader,
  ids: readonly UserId[],
): Promise<Map<UserId, string>> {
  const users = await withDeleted(db)
    .where((user) => user.id.in([...new Set(ids)]))
    .where((user) => user.deletedAt.isNotNull())
    .where((user) => user.role.in(bandRoles))
    .select("id", "name")
    .all();
  return new Map(users.map((user) => [userIdSchema.parse(user.id), user.name]));
}

export async function hasMember(tx: Tx, id: UserId): Promise<boolean> {
  return (await bandMembers(tx).where({ id }).select("id").first()) !== null;
}

export async function getCalendarToken(db: Reader, id: UserId): Promise<string | undefined> {
  const user = await db.orm.User.where({ id }).select("calendarToken").first();
  return user?.calendarToken ?? undefined;
}

export async function setUserLocale(db: Db, id: UserId, locale: Locale): Promise<void> {
  await transaction(db, (tx) => tx.orm.User.where({ id }).update({ locale }));
}

export function rotateCalendarToken(db: Db, id: UserId): Promise<boolean> {
  return transaction(
    db,
    async (tx) => (await tx.orm.User.where({ id }).update({ calendarToken: newToken() })) !== null,
  );
}

export async function findCalendarUser(db: Reader, token: string): Promise<User | undefined> {
  const user = await db.orm.User.where({ calendarToken: token })
    .select(...fields)
    .first();
  return user ? toUser(user) : undefined;
}

function refuseSelf(actorId: UserId, id: UserId) {
  if (actorId === id) {
    throw new UserChangeRefusedError("ownAccount");
  }
}

async function hasNoAccount(tx: Tx, id: UserId): Promise<boolean> {
  return (await tx.orm.User.where({ id, subject: null }).select("id").first()) !== null;
}

export function changeUser(
  db: Db,
  actorId: UserId,
  { id, role }: UserChangeInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    refuseSelf(actorId, id);
    if (role !== "crew" && (await hasNoAccount(tx, id))) {
      throw new UserChangeRefusedError("withoutAccount");
    }
    return (await tx.orm.User.where({ id }).update({ role })) !== null;
  });
}

export function deleteUser(db: Db, actorId: UserId, id: UserId): Promise<void> {
  return transaction(db, async (tx) => {
    refuseSelf(actorId, id);
    if (await hasNoAccount(tx, id)) {
      throw new UserChangeRefusedError("withoutAccount");
    }
    await tx.orm.User.where({ id }).delete();
    await tx.orm.Session.where({ userId: id }).deleteAll();
  });
}

export function restoreUser(db: Db, id: UserId): Promise<boolean> {
  return transaction(
    db,
    async (tx) =>
      (await withDeleted(tx)
        .where((user) => user.subject.isNotNull())
        .where({ id })
        .update({ deletedAt: null })) !== null,
  );
}
