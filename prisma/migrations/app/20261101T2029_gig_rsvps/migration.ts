#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/18306ccbec807eaabd1d4590c46b5cd4b76e9e9ac1addd1669277a4e3da00431/contract";
import endContract from "../../snapshots/18306ccbec807eaabd1d4590c46b5cd4b76e9e9ac1addd1669277a4e3da00431/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/b2eba5d4bd3941805fe6ce68bdba01553830972b05fe121e7e9d3534fa6e8b5b/contract";
import startContract from "../../snapshots/b2eba5d4bd3941805fe6ce68bdba01553830972b05fe121e7e9d3534fa6e8b5b/contract.json" with { type: "json" };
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
        table: "gig_rsvps",
        columns: [
          col("answer", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("answered_at", "TEXT", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: "sqlite/datetime@1" },
          }),
          col("gig_id", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("user_id", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
        ],
        constraints: [
          primaryKey(["gig_id", "user_id"]),
          foreignKey(["gig_id"], "gigs", ["id"], { onDelete: "cascade" }),
          foreignKey(["user_id"], "users", ["id"], { onDelete: "cascade" }),
        ],
      }),
      this.createIndex({
        table: "gig_rsvps",
        index: "gig_rsvps_gig_id_idx_f99649af",
        columns: ["gig_id"],
      }),
      this.createIndex({
        table: "gig_rsvps",
        index: "gig_rsvps_user_id_idx_6c952402",
        columns: ["user_id"],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
