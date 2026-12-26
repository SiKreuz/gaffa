#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/4ee67ba1ec389de07cbec169c0111d9eb53aae6a17fbf1f2c381b9254daf7487/contract";
import startContract from "../../snapshots/4ee67ba1ec389de07cbec169c0111d9eb53aae6a17fbf1f2c381b9254daf7487/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/60c287d207f1d4294fd84803ee64c9b633a0abb30b8f33c33191bfe810992ebd/contract";
import endContract from "../../snapshots/60c287d207f1d4294fd84803ee64c9b633a0abb30b8f33c33191bfe810992ebd/contract.json" with { type: "json" };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  foreignKey,
  primaryKey,
  sql,
} from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: "attachments",
        columns: [
          col("created_at", "TEXT", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: "sqlite/datetime@1" },
          }),
          col("gig_id", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("id", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("kind", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("mime_type", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("name", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("size", "INTEGER", { notNull: true, codecRef: { codecId: "sqlite/integer@1" } }),
          col("uploaded_by_id", "TEXT", { codecRef: { codecId: "sqlite/text@1" } }),
        ],
        constraints: [
          primaryKey(["id"]),
          foreignKey(["gig_id"], "gigs", ["id"], { onDelete: "cascade" }),
          foreignKey(["uploaded_by_id"], "users", ["id"], { onDelete: "setNull" }),
        ],
      }),
      this.createIndex({
        table: "attachments",
        index: "attachments_gig_id_idx_f99649af",
        columns: ["gig_id"],
      }),
      this.createIndex({
        table: "attachments",
        index: "attachments_uploaded_by_id_idx_3b353c4a",
        columns: ["uploaded_by_id"],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
