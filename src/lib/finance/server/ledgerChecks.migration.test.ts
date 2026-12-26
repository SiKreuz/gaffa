import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

import { assert, describe, expect } from "vitest";
import { z } from "zod";

import { ledgerEntryIdSchema } from "#lib/ids.js";
import { toDay } from "#lib/server/clock.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { buildExpenseInput } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";

const migrationDir = "prisma/migrations/app/20261202T1345_ledger_checks";

const stepSchema = z.object({ sql: z.string() });

const opsSchema = z.array(z.object({ operationClass: z.string(), execute: z.array(stepSchema) }));

async function backfillSql(): Promise<string[]> {
  const ops = opsSchema.parse(await Bun.file(join(migrationDir, "ops.json")).json());
  return ops
    .filter((op) => op.operationClass === "data")
    .flatMap((op) => op.execute.map((step) => step.sql));
}

async function insertEntry(db: Db, settled: { at: Temporal.Instant; by: string } | null) {
  const id = newId(ledgerEntryIdSchema);
  const { direction, category, amount, date } = buildExpenseInput();
  await transaction(db, (tx) =>
    tx.orm.LedgerEntry.create({
      id,
      direction,
      category,
      amount,
      date: toDay(date),
      settledAt: settled?.at ?? null,
      settledById: settled?.by ?? null,
    }),
  );
  return id;
}

describe("the ledger checks migration", () => {
  test("ticks every check on settled entries and leaves open ones open", async ({
    db,
    root,
    insertUser,
  }) => {
    const treasurer = await insertUser();
    const at = Temporal.Instant.from("2026-11-20T18:30:00.000Z");
    const settledId = await insertEntry(db, { at, by: treasurer.id });
    const openId = await insertEntry(db, null);
    const sqlite = new DatabaseSync(join(root, "test.db"));
    for (const sql of await backfillSql()) {
      sqlite.exec(sql);
    }
    sqlite.close();

    const settled = await db.orm.LedgerEntry.where({ id: settledId }).first();
    const open = await db.orm.LedgerEntry.where({ id: openId }).first();

    assert(settled !== null);
    assert(open !== null);

    expect(settled).toMatchObject({
      filedAt: at,
      filedById: treasurer.id,
      bookedAt: at,
      bookedById: treasurer.id,
    });
    expect(open).toMatchObject({ filedAt: null, bookedAt: null, settledAt: null });
  });
});
