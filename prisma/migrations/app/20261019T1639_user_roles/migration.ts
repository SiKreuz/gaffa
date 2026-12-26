#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/aaca5aa1d20e37e60965e7b2f6c6365001894acb96ae60f33d4337cd4d412b5e/contract";
import endContract from "../../snapshots/aaca5aa1d20e37e60965e7b2f6c6365001894acb96ae60f33d4337cd4d412b5e/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/7d13b3fe73896dcbbba65aa2d59391d250cf12af434f4563645e379a3c5256b6/contract";
import startContract from "../../snapshots/7d13b3fe73896dcbbba65aa2d59391d250cf12af434f4563645e379a3c5256b6/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "users",
        column: { name: "active", typeSql: "INTEGER", defaultSql: "DEFAULT 1", nullable: false },
      }),
      this.addColumn({
        table: "users",
        column: {
          name: "role",
          typeSql: "TEXT",
          defaultSql: "DEFAULT 'viewer'",
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
