#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/3d1907d7ad88b3cbcd4c24a2a148b59d45b7609d7bb7a2e546bbf4b39443678e/contract";
import startContract from "../../snapshots/3d1907d7ad88b3cbcd4c24a2a148b59d45b7609d7bb7a2e546bbf4b39443678e/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/ab82cf7acba419f6d721464102efb24b6e3fa99b1f4eceea1a0111481969b46e/contract";
import endContract from "../../snapshots/ab82cf7acba419f6d721464102efb24b6e3fa99b1f4eceea1a0111481969b46e/contract.json" with { type: "json" };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  foreignKey,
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
        table: "band_documents",
        columns: [
          col("file_id", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("id", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("kind", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("mime_type", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("name", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("on_every_gig", "INTEGER", {
            notNull: true,
            default: lit("1"),
            codecRef: { codecId: "sqlite/integer@1" },
          }),
          col("position", "INTEGER", { notNull: true, codecRef: { codecId: "sqlite/integer@1" } }),
          col("size", "INTEGER", { notNull: true, codecRef: { codecId: "sqlite/integer@1" } }),
          col("title", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("updated_at", "TEXT", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: "sqlite/datetime@1" },
          }),
          col("updated_by_id", "TEXT", { codecRef: { codecId: "sqlite/text@1" } }),
          col("version", "INTEGER", {
            notNull: true,
            default: lit("1"),
            codecRef: { codecId: "sqlite/integer@1" },
          }),
        ],
        constraints: [
          primaryKey(["id"]),
          foreignKey(["updated_by_id"], "users", ["id"], { onDelete: "setNull" }),
        ],
      }),
      this.createIndex({
        table: "band_documents",
        index: "band_documents_updated_by_id_idx_436647f7",
        columns: ["updated_by_id"],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
