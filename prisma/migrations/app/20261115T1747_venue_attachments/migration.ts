#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/c569dec0862f49853aee4b10350d07fd7127f319b02aa446c3620b71a1cbc435/contract";
import endContract from "../../snapshots/c569dec0862f49853aee4b10350d07fd7127f319b02aa446c3620b71a1cbc435/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/cba08d95d343687330c4d07a3f12ecce22bbcfd16df0b25d3eb5455dc15d229c/contract";
import startContract from "../../snapshots/cba08d95d343687330c4d07a3f12ecce22bbcfd16df0b25d3eb5455dc15d229c/contract.json" with { type: "json" };
import { Migration, MigrationCLI, sql } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.recreateTable({
        tableName: "attachments",
        contractTable: {
          columns: [
            {
              name: "created_at",
              typeSql: "TEXT",
              default: { kind: "function", expression: sql`now()` },
              codecRef: { codecId: "sqlite/datetime@1" },
              nullable: false,
            },
            {
              name: "gig_id",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/text@1" },
              nullable: true,
            },
            {
              name: "id",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
            {
              name: "kind",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
            {
              name: "mime_type",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
            {
              name: "name",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
            {
              name: "size",
              typeSql: "INTEGER",
              codecRef: { codecId: "sqlite/integer@1" },
              nullable: false,
            },
            {
              name: "uploaded_by_id",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/text@1" },
              nullable: true,
            },
            {
              name: "venue_id",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/text@1" },
              nullable: true,
            },
          ],
          primaryKey: { columns: ["id"] },
          uniques: [],
          foreignKeys: [
            {
              columns: ["gig_id"],
              references: { table: "gigs", columns: ["id"] },
              onDelete: "cascade",
            },
            {
              columns: ["venue_id"],
              references: { table: "venues", columns: ["id"] },
              onDelete: "cascade",
            },
            {
              columns: ["uploaded_by_id"],
              references: { table: "users", columns: ["id"] },
              onDelete: "setNull",
            },
          ],
        },
        schemaColumnNames: [
          "created_at",
          "gig_id",
          "id",
          "kind",
          "mime_type",
          "name",
          "size",
          "uploaded_by_id",
        ],
        indexes: [
          { name: "attachments_gig_id_idx_f99649af", columns: ["gig_id"] },
          { name: "attachments_uploaded_by_id_idx_3b353c4a", columns: ["uploaded_by_id"] },
          { name: "attachments_venue_id_idx_7506cf3f", columns: ["venue_id"] },
        ],
        summary:
          "Recreates table attachments to apply schema changes: database/attachments/column:gig_id; database/attachments/foreign-key:venue_id->.venues(id); database/attachments/column:venue_id",
        postchecks: [
          {
            description: 'verify "gig_id" nullability on "attachments"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('attachments') WHERE name = 'gig_id' AND "notnull" = 0`,
          },
          {
            description: 'verify "venue_id" nullability on "attachments"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('attachments') WHERE name = 'venue_id' AND "notnull" = 0`,
          },
          {
            description: 'verify foreign key (gig_id) → gigs(id) on "attachments"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('attachments') f WHERE f."table" = 'gigs' AND f.on_delete = 'CASCADE' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('gig_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify foreign key (venue_id) → venues(id) on "attachments"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('attachments') f WHERE f."table" = 'venues' AND f.on_delete = 'CASCADE' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('venue_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify foreign key (uploaded_by_id) → users(id) on "attachments"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('attachments') f WHERE f."table" = 'users' AND f.on_delete = 'SET NULL' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('uploaded_by_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify "attachments" has exactly 3 foreign keys',
            sql: "SELECT (SELECT COUNT(DISTINCT id) FROM pragma_foreign_key_list('attachments')) = 3",
          },
        ],
        operationClass: "widening",
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
