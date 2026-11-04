import { DatabaseSync } from "node:sqlite";

import sqlite from "@prisma/orm-sqlite/runtime";
import { contractFromJson } from "@prisma/orm-sqlite/static";

import type { Contract } from "../../../prisma/contract";
import contractJson from "../../../prisma/contract.json" with { type: "json" };
import { softDeleteMiddleware } from "./softDelete";

const contract = contractFromJson<Contract>(contractJson);

export function createDb(path: string) {
  const setup = new DatabaseSync(path);
  setup.exec("PRAGMA journal_mode = WAL");
  setup.close();
  return sqlite({ contract, path, middleware: [softDeleteMiddleware(contract)] });
}

export type Db = ReturnType<typeof createDb>;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
export type Reader = Pick<Db, "orm">;

export type { Models } from "../../../prisma/contract";
export type { Scalars } from "@prisma/orm-sqlite/family-contract/types";

export async function ping(db: Reader): Promise<void> {
  await db.orm.Gig.select("id").first();
}

export function newId(): string {
  return Bun.randomUUIDv7();
}

export function newToken(): string {
  return Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url");
}

export function positioned<Parent extends object, R extends object>(
  parent: Parent,
  rows: readonly R[],
): (Parent & R & { id: string; position: number })[] {
  return rows.map((row, position) => ({ id: newId(), ...parent, position, ...row }));
}

// Each Prisma transaction opens its own connection, so overlapping writes fail with SQLITE_BUSY.
const pendingWrites = new WeakMap<Db, Promise<unknown>>();

async function afterPendingWrites<R>(db: Db, fn: (tx: Tx) => Promise<R>): Promise<R> {
  await pendingWrites.get(db);
  return db.transaction(fn);
}

export function transaction<R>(db: Db, fn: (tx: Tx) => Promise<R>): Promise<R> {
  const next = afterPendingWrites(db, fn);
  pendingWrites.set(db, Promise.allSettled([next]));
  return next;
}
