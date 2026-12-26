#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/8f97a00aa2a6ab9c45382af86b93e4dc9972a944d132305349a79484e1877634/contract";
import endContract from "../../snapshots/8f97a00aa2a6ab9c45382af86b93e4dc9972a944d132305349a79484e1877634/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/71749d923ba2a622b625e875c6e0bca5c4017da1dbdf3d78ac814b26c0684d27/contract";
import startContract from "../../snapshots/71749d923ba2a622b625e875c6e0bca5c4017da1dbdf3d78ac814b26c0684d27/contract.json" with { type: "json" };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  foreignKey,
  lit,
  primaryKey,
} from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: "setlist_entries",
        columns: [
          col("gig_id", "TEXT", { notNull: true }),
          col("id", "TEXT", { notNull: true }),
          col("position", "INTEGER", { notNull: true }),
          col("song_id", "TEXT", { notNull: true }),
        ],
        constraints: [
          primaryKey(["id"]),
          foreignKey(["gig_id"], "gigs", ["id"], { onDelete: "cascade" }),
          foreignKey(["song_id"], "songs", ["id"], { onDelete: "cascade" }),
        ],
      }),
      this.createTable({
        table: "songs",
        columns: [
          col("created_at", "TEXT", { notNull: true, default: fn("now()") }),
          col("duration_sec", "INTEGER", { notNull: true }),
          col("id", "TEXT", { notNull: true }),
          col("notes", "TEXT", { notNull: true, default: lit("") }),
          col("title", "TEXT", { notNull: true }),
        ],
        constraints: [primaryKey(["id"])],
      }),
      this.createIndex({
        table: "setlist_entries",
        index: "setlist_entries_gig_id_idx_f99649af",
        columns: ["gig_id"],
      }),
      this.createIndex({
        table: "setlist_entries",
        index: "setlist_entries_song_id_idx_2e2805d0",
        columns: ["song_id"],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
