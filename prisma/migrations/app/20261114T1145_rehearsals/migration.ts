#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/94f95f1f03adb7f04484c68607f35b0a79003e3bab222c3c17d4ddbf252df430/contract";
import endContract from "../../snapshots/94f95f1f03adb7f04484c68607f35b0a79003e3bab222c3c17d4ddbf252df430/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/3138fe4dafdb3fd87d11209de991fc4525baeffc43d73529a899e7e0e38d541c/contract";
import startContract from "../../snapshots/3138fe4dafdb3fd87d11209de991fc4525baeffc43d73529a899e7e0e38d541c/contract.json" with { type: "json" };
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
        table: "rehearsal_rsvps",
        columns: [
          col("answer", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("answered_at", "TEXT", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: "sqlite/datetime@1" },
          }),
          col("rehearsal_id", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("user_id", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
        ],
        constraints: [
          primaryKey(["rehearsal_id", "user_id"]),
          foreignKey(["rehearsal_id"], "rehearsals", ["id"], { onDelete: "cascade" }),
          foreignKey(["user_id"], "users", ["id"], { onDelete: "cascade" }),
        ],
      }),
      this.createTable({
        table: "rehearsals",
        columns: [
          col("cancelled_at", "TEXT", { codecRef: { codecId: "sqlite/datetime@1" } }),
          col("created_at", "TEXT", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: "sqlite/datetime@1" },
          }),
          col("date", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("deleted_at", "TEXT", { codecRef: { codecId: "sqlite/datetime@1" } }),
          col("end", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("id", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("notes", "TEXT", {
            notNull: true,
            default: lit(""),
            codecRef: { codecId: "sqlite/text@1" },
          }),
          col("place", "TEXT", {
            notNull: true,
            default: lit(""),
            codecRef: { codecId: "sqlite/text@1" },
          }),
          col("start", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
        ],
        constraints: [primaryKey(["id"])],
      }),
      this.createIndex({
        table: "rehearsal_rsvps",
        index: "rehearsal_rsvps_rehearsal_id_idx_b4c1b824",
        columns: ["rehearsal_id"],
      }),
      this.createIndex({
        table: "rehearsal_rsvps",
        index: "rehearsal_rsvps_user_id_idx_6c952402",
        columns: ["user_id"],
      }),
      this.createIndex({
        table: "rehearsals",
        index: "rehearsals_date_idx_b4ca319c",
        columns: ["date"],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
