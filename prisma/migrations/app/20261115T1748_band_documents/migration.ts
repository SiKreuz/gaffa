#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/c569dec0862f49853aee4b10350d07fd7127f319b02aa446c3620b71a1cbc435/contract";
import startContract from "../../snapshots/c569dec0862f49853aee4b10350d07fd7127f319b02aa446c3620b71a1cbc435/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/eb4a5535e3dc2700c381791001b469f37666a52ccff90fd5ab73b755feda7abd/contract";
import endContract from "../../snapshots/eb4a5535e3dc2700c381791001b469f37666a52ccff90fd5ab73b755feda7abd/contract.json" with { type: "json" };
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
