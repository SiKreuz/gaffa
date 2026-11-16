#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/3468e764c827a43f05480a484be9fba7b620909d66c74369a7f75ffbb70a42c5/contract";
import startContract from "../../snapshots/3468e764c827a43f05480a484be9fba7b620909d66c74369a7f75ffbb70a42c5/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/015be88fe90fdc2b906393c05bb25f50cc5f6e6ead2e46269ca7f58a428b75d9/contract";
import endContract from "../../snapshots/015be88fe90fdc2b906393c05bb25f50cc5f6e6ead2e46269ca7f58a428b75d9/contract.json" with { type: "json" };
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
