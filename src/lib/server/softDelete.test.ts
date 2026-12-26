import { assert, describe, expect } from "vitest";

import type { UserId } from "#lib/ids.js";
import { createSession } from "#lib/user/server/session.service.js";

import { now } from "./clock";
import { transaction } from "./db";
import type { Db } from "./db";
import { test } from "./testing";

function deleteRow(db: Db, id: UserId) {
  return transaction(db, (tx) => tx.orm.User.where({ id }).deleteFirst());
}

function findRemoved(db: Db, id: UserId) {
  return db.orm.User.where({ id })
    .where((user) => user.deletedAt.isNotNull())
    .first();
}

describe("soft delete", () => {
  test("hides a deleted row from reads", async ({ db, insertUser }) => {
    const kept = await insertUser();
    const removed = await insertUser();

    await deleteRow(db, removed.id);
    const rows = await db.orm.User.select("id").all();

    expect(rows).toStrictEqual([{ id: kept.id }]);
  });

  test("keeps the row and stamps it as deleted", async ({ db, insertUser }) => {
    const user = await insertUser();
    const before = now();

    await deleteRow(db, user.id);
    const removed = await findRemoved(db, user.id);

    assert(removed?.deletedAt);

    expect(removed.deletedAt.epochMilliseconds).toBeGreaterThanOrEqual(
      before.epochMilliseconds - 1000,
    );
  });

  test("keeps the first stamp when a row is deleted again", async ({ db, insertUser }) => {
    const user = await insertUser();
    await deleteRow(db, user.id);
    const first = await findRemoved(db, user.id);

    await deleteRow(db, user.id);
    const second = await findRemoved(db, user.id);

    expect(second?.deletedAt).toStrictEqual(first?.deletedAt);
  });

  test("leaves a deleted row unchanged by updates", async ({ db, insertUser }) => {
    const user = await insertUser();
    await deleteRow(db, user.id);

    const updated = await transaction(db, (tx) =>
      tx.orm.User.where({ id: user.id }).updateFirst({ crew: true }),
    );
    const removed = await findRemoved(db, user.id);

    expect(updated).toBeNull();
    expect(removed?.crew).toBe(false);
  });

  test("resolves a relation to a deleted row as null", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { id } = await createSession(db, user.id);
    await deleteRow(db, user.id);

    const session = await db.orm.Session.where({ id }).include("user").first();

    expect(session?.user).toBeNull();
  });
});
