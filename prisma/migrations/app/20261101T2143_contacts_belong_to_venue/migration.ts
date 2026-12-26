#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/627bca849ebce02fdf6b86dc96585fc929841a6c2ce095031f3676e724c417f4/contract";
import startContract from "../../snapshots/627bca849ebce02fdf6b86dc96585fc929841a6c2ce095031f3676e724c417f4/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/4f5f120cb4aa4915674c35a39f3fedef5427a0200f267a0046583681e5f0feeb/contract";
import endContract from "../../snapshots/4f5f120cb4aa4915674c35a39f3fedef5427a0200f267a0046583681e5f0feeb/contract.json" with { type: "json" };
import { Migration, MigrationCLI, dataTransform, sql } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "contacts",
        column: {
          name: "venue_id",
          typeSql: "TEXT",
          codecRef: { codecId: "sqlite/text@1" },
          nullable: true,
        },
      }),
      dataTransform({
        id: "data_migration.backfill-contacts-venue_id",
        label: 'Backfill NULLs in "contacts"."venue_id" before NOT NULL tightening',
        table: "contacts",
        description: "A contact belongs to the venue whose name matches its company",
        run: () =>
          `UPDATE "contacts" SET "venue_id" = (SELECT "venues"."id" FROM "venues" WHERE trim("venues"."name") = trim("contacts"."company") COLLATE NOCASE ORDER BY "venues"."id" LIMIT 1) WHERE trim("company") <> ''`,
      }),
      dataTransform({
        id: "contact-venue-from-gigs",
        label: "Take the venue of the latest linked gig",
        table: "contacts",
        description:
          "A contact without a matching company belongs to the venue of its most recent gig",
        run: () =>
          `UPDATE "contacts" SET "venue_id" = (SELECT "gigs"."venue_id" FROM "gig_contacts" JOIN "gigs" ON "gigs"."id" = "gig_contacts"."gig_id" WHERE "gig_contacts"."contact_id" = "contacts"."id" AND "gigs"."venue_id" IS NOT NULL ORDER BY "gigs"."date" DESC, "gigs"."id" DESC LIMIT 1) WHERE "venue_id" IS NULL`,
      }),
      dataTransform({
        id: "unlink-contacts-without-venue",
        label: "Unlink contacts without a venue from their gigs",
        table: "gig_contacts",
        description: "Contacts that match no venue lose their gig links",
        run: () =>
          `DELETE FROM "gig_contacts" WHERE "contact_id" IN (SELECT "id" FROM "contacts" WHERE "venue_id" IS NULL)`,
      }),
      dataTransform({
        id: "delete-contacts-without-venue",
        label: "Delete contacts without a venue",
        table: "contacts",
        description: "Contacts that match no venue are removed",
        run: () => `DELETE FROM "contacts" WHERE "venue_id" IS NULL`,
      }),
      this.recreateTable({
        tableName: "contacts",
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
              name: "email",
              typeSql: "TEXT",
              default: { kind: "literal", value: "" },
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
              name: "name",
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
              name: "phone",
              typeSql: "TEXT",
              default: { kind: "literal", value: "" },
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
            {
              name: "roles",
              typeSql: "TEXT",
              default: { kind: "literal", value: "[]" },
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
            {
              name: "venue_id",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
          ],
          primaryKey: { columns: ["id"] },
          uniques: [],
          foreignKeys: [
            {
              columns: ["venue_id"],
              references: { table: "venues", columns: ["id"] },
              onDelete: "cascade",
            },
          ],
        },
        schemaColumnNames: [
          "company",
          "created_at",
          "email",
          "id",
          "name",
          "notes",
          "phone",
          "roles",
          "venue_id",
        ],
        indexes: [{ name: "contacts_venue_id_idx_7506cf3f", columns: ["venue_id"] }],
        summary:
          "Recreates table contacts to apply schema changes: database/contacts/column:venue_id; database/contacts/foreign-key:venue_id->.venues(id)",
        postchecks: [
          {
            description: 'verify "venue_id" nullability on "contacts"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('contacts') WHERE name = 'venue_id' AND "notnull" = 1`,
            requiredColumn: { column: "venue_id", reason: "backfillMissedRows" },
          },
          {
            description: 'verify foreign key (venue_id) → venues(id) on "contacts"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('contacts') f WHERE f."table" = 'venues' AND f.on_delete = 'CASCADE' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('venue_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify "contacts" has exactly 1 foreign keys',
            sql: "SELECT (SELECT COUNT(DISTINCT id) FROM pragma_foreign_key_list('contacts')) = 1",
          },
        ],
        operationClass: "destructive",
      }),
      this.dropColumn({ table: "contacts", column: "company" }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
