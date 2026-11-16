#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/a866dacab0d08ba6ecd5265e217477493dbbb4b1964d128651c021d0215e57ff/contract";
import startContract from "../../snapshots/a866dacab0d08ba6ecd5265e217477493dbbb4b1964d128651c021d0215e57ff/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/d1e2766fb5e0df5a0d7724f1b73339759ea534dd344bf5e8efba174b1986f5f1/contract";
import endContract from "../../snapshots/d1e2766fb5e0df5a0d7724f1b73339759ea534dd344bf5e8efba174b1986f5f1/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "users",
        column: {
          name: "avatar_type",
          typeSql: "TEXT",
          codecRef: { codecId: "sqlite/text@1" },
          nullable: true,
        },
      }),
      this.addColumn({
        table: "users",
        column: {
          name: "avatar_updated_at",
          typeSql: "TEXT",
          codecRef: { codecId: "sqlite/datetime@1" },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
