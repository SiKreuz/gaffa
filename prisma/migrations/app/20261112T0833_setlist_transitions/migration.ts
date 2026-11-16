#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/2d3915aa74ea089d6817dfc0043467fca6106062d122ebae0585d3449b73c960/contract";
import startContract from "../../snapshots/2d3915aa74ea089d6817dfc0043467fca6106062d122ebae0585d3449b73c960/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/aa0b2c2ca4ebef8bc505ab169b593bd4080c10a1fad637afaecab46fa3c5391d/contract";
import endContract from "../../snapshots/aa0b2c2ca4ebef8bc505ab169b593bd4080c10a1fad637afaecab46fa3c5391d/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.recreateTable({
        tableName: "setlist_entries",
        contractTable: {
          columns: [
            {
              name: "gig_id",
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
              name: "position",
              typeSql: "INTEGER",
              codecRef: { codecId: "sqlite/integer@1" },
              nullable: false,
            },
            {
              name: "song_id",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/text@1" },
              nullable: true,
            },
            {
              name: "text",
              typeSql: "TEXT",
              default: { kind: "literal", value: "" },
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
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
              columns: ["song_id"],
              references: { table: "songs", columns: ["id"] },
              onDelete: "cascade",
            },
          ],
        },
        schemaColumnNames: ["gig_id", "id", "position", "song_id"],
        indexes: [
          { name: "setlist_entries_gig_id_idx_f99649af", columns: ["gig_id"] },
          { name: "setlist_entries_song_id_idx_2e2805d0", columns: ["song_id"] },
        ],
        summary:
          "Recreates table setlist_entries to apply schema changes: database/setlist_entries/column:song_id; database/setlist_entries/column:text",
        postchecks: [
          {
            description: 'verify "song_id" nullability on "setlist_entries"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('setlist_entries') WHERE name = 'song_id' AND "notnull" = 0`,
          },
          {
            description: 'verify "text" nullability on "setlist_entries"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('setlist_entries') WHERE name = 'text' AND "notnull" = 1`,
          },
        ],
        operationClass: "widening",
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
