#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/c5a73ff811782542bd3d6951cc10e147f478af97527d5e3ba4295439c2bc1378/contract";
import startContract from "../../snapshots/c5a73ff811782542bd3d6951cc10e147f478af97527d5e3ba4295439c2bc1378/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/d42ede2b7869de03d8653d8e0416aaf48e3d5683c03441236aac30efee034374/contract";
import endContract from "../../snapshots/d42ede2b7869de03d8653d8e0416aaf48e3d5683c03441236aac30efee034374/contract.json" with { type: "json" };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: "rehearsal_series",
        columns: [
          col("created_at", "TEXT", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: "sqlite/datetime@1" },
          }),
          col("deleted_at", "TEXT", { codecRef: { codecId: "sqlite/datetime@1" } }),
          col("end", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("from", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("id", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("notes", "TEXT", {
            notNull: true,
            default: lit(""),
            codecRef: { codecId: "sqlite/text@1" },
          }),
          col("place", "TEXT", {
            notNull: true,
            default: lit(""),
            codecRef: { codecId: "sqlite/text@1" },
          }),
          col("start", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("until", "TEXT", { codecRef: { codecId: "sqlite/text@1" } }),
          col("weekday", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
        ],
        constraints: [primaryKey(["id"])],
      }),
      this.recreateTable({
        tableName: "rehearsals",
        contractTable: {
          columns: [
            {
              name: "cancelled_at",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/datetime@1" },
              nullable: true,
            },
            {
              name: "created_at",
              typeSql: "TEXT",
              default: { kind: "function", expression: sql`now()` },
              codecRef: { codecId: "sqlite/datetime@1" },
              nullable: false,
            },
            {
              name: "date",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
            {
              name: "deleted_at",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/datetime@1" },
              nullable: true,
            },
            {
              name: "detached",
              typeSql: "INTEGER",
              default: { kind: "literal", value: "0" },
              codecRef: { codecId: "sqlite/integer@1" },
              nullable: false,
            },
            {
              name: "end",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
            {
              name: "id",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
            {
              name: "notes",
              typeSql: "TEXT",
              default: { kind: "literal", value: "" },
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
            {
              name: "place",
              typeSql: "TEXT",
              default: { kind: "literal", value: "" },
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
            {
              name: "series_id",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/text@1" },
              nullable: true,
            },
            {
              name: "start",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
          ],
          primaryKey: { columns: ["id"] },
          uniques: [],
          foreignKeys: [
            {
              columns: ["series_id"],
              references: { table: "rehearsal_series", columns: ["id"] },
              onDelete: "setNull",
            },
          ],
        },
        schemaColumnNames: [
          "cancelled_at",
          "created_at",
          "date",
          "deleted_at",
          "end",
          "id",
          "notes",
          "place",
          "start",
        ],
        indexes: [
          { name: "rehearsals_date_idx_b4ca319c", columns: ["date"] },
          { name: "rehearsals_series_id_idx_57e32972", columns: ["series_id"] },
        ],
        summary:
          "Recreates table rehearsals to apply schema changes: database/rehearsals/foreign-key:series_id->.rehearsal_series(id); database/rehearsals/column:detached; database/rehearsals/column:series_id",
        postchecks: [
          {
            description: 'verify "detached" nullability on "rehearsals"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('rehearsals') WHERE name = 'detached' AND "notnull" = 1`,
          },
          {
            description: 'verify "series_id" nullability on "rehearsals"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('rehearsals') WHERE name = 'series_id' AND "notnull" = 0`,
          },
          {
            description: 'verify foreign key (series_id) → rehearsal_series(id) on "rehearsals"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('rehearsals') f WHERE f."table" = 'rehearsal_series' AND f.on_delete = 'SET NULL' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('series_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify "rehearsals" has exactly 1 foreign keys',
            sql: "SELECT (SELECT COUNT(DISTINCT id) FROM pragma_foreign_key_list('rehearsals')) = 1",
          },
        ],
        operationClass: "widening",
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
