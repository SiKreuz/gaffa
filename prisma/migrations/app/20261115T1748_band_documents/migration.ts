#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/fe88087eeb2bc34a66a5c811de25f2c97a088628ae79b7abe55675ca8ab761f9/contract";
import startContract from "../../snapshots/fe88087eeb2bc34a66a5c811de25f2c97a088628ae79b7abe55675ca8ab761f9/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/80165e96b91aa60d890eae784f7825891f0fb76f84cf2212eae8ee0748f28b1a/contract";
import endContract from "../../snapshots/80165e96b91aa60d890eae784f7825891f0fb76f84cf2212eae8ee0748f28b1a/contract.json" with { type: "json" };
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
