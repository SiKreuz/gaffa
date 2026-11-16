#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/a5a99e899d74c14fa092dd7c757d038dafddbbf86dedacf49d07e3597381dbc5/contract";
import startContract from "../../snapshots/a5a99e899d74c14fa092dd7c757d038dafddbbf86dedacf49d07e3597381dbc5/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/cba08d95d343687330c4d07a3f12ecce22bbcfd16df0b25d3eb5455dc15d229c/contract";
import endContract from "../../snapshots/cba08d95d343687330c4d07a3f12ecce22bbcfd16df0b25d3eb5455dc15d229c/contract.json" with { type: "json" };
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
