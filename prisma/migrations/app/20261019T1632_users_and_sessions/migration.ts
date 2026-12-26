#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/4b0534b5ef3f973757545f41d43cd5ae39c1613da8d2ecb5dbe94f0c6524f234/contract";
import startContract from "../../snapshots/4b0534b5ef3f973757545f41d43cd5ae39c1613da8d2ecb5dbe94f0c6524f234/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/617edf2fe3c4a63e98db8c226dd999a8a20cf677b19fe492b2abb78f97dc4360/contract";
import endContract from "../../snapshots/617edf2fe3c4a63e98db8c226dd999a8a20cf677b19fe492b2abb78f97dc4360/contract.json" with { type: "json" };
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
