#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/f2bae6ca1919671f96d07c6e81832b967323a976516869feb582d0577ca425ef/contract";
import startContract from "../../snapshots/f2bae6ca1919671f96d07c6e81832b967323a976516869feb582d0577ca425ef/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/9209742912715f6661ee6c974032477c7390613d3885490f9b5e53c3ab6c357c/contract";
import endContract from "../../snapshots/9209742912715f6661ee6c974032477c7390613d3885490f9b5e53c3ab6c357c/contract.json" with { type: "json" };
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
