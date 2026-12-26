#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/f2f3b98aed2dd6bf3b66fd69f300fb7f844d006ac43601a9f5dbf00c75585eed/contract";
import startContract from "../../snapshots/f2f3b98aed2dd6bf3b66fd69f300fb7f844d006ac43601a9f5dbf00c75585eed/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/7d13b3fe73896dcbbba65aa2d59391d250cf12af434f4563645e379a3c5256b6/contract";
import endContract from "../../snapshots/7d13b3fe73896dcbbba65aa2d59391d250cf12af434f4563645e379a3c5256b6/contract.json" with { type: "json" };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  foreignKey,
  lit,
  primaryKey,
  unique,
} from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: "sessions",
        columns: [
          col("expires_at", "TEXT", { notNull: true }),
          col("id", "TEXT", { notNull: true }),
          col("user_id", "TEXT", { notNull: true }),
        ],
        constraints: [
          primaryKey(["id"]),
          foreignKey(["user_id"], "users", ["id"], { onDelete: "cascade" }),
        ],
      }),
      this.createTable({
        table: "users",
        columns: [
          col("created_at", "TEXT", { notNull: true, default: fn("now()") }),
          col("email", "TEXT", { notNull: true, default: lit("") }),
          col("id", "TEXT", { notNull: true }),
          col("last_login_at", "TEXT", { notNull: true, default: fn("now()") }),
          col("name", "TEXT", { notNull: true, default: lit("") }),
          col("subject", "TEXT", { notNull: true }),
        ],
        constraints: [primaryKey(["id"]), unique(["subject"])],
      }),
      this.createIndex({
        table: "sessions",
        index: "sessions_user_id_idx_6c952402",
        columns: ["user_id"],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
