#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/6fb9631de8b6a0f223c8eba9a99dc6f09d30fc8ab70823554746e31d6434bdbc/contract";
import endContract from "../../snapshots/6fb9631de8b6a0f223c8eba9a99dc6f09d30fc8ab70823554746e31d6434bdbc/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/7e0c1d858ae7d2457d7a4525f7df55cdf3f3a44d91e48d5d0030c96e77bec57d/contract";
import startContract from "../../snapshots/7e0c1d858ae7d2457d7a4525f7df55cdf3f3a44d91e48d5d0030c96e77bec57d/contract.json" with { type: "json" };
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
