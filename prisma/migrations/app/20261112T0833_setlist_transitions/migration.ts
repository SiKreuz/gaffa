#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/25433f96931301d1b85d30286cfde066307cc078d817645073a6516e00fb77fb/contract";
import startContract from "../../snapshots/25433f96931301d1b85d30286cfde066307cc078d817645073a6516e00fb77fb/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/f4317464c73c686bdae6a140b073ef27dab67ffa10296c952063310ae99bb23e/contract";
import endContract from "../../snapshots/f4317464c73c686bdae6a140b073ef27dab67ffa10296c952063310ae99bb23e/contract.json" with { type: "json" };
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
