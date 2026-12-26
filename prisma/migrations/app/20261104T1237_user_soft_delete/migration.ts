#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/b1ab2788e774af05b895f00248805cfe595c31fcb5e3e5092379f537c6b1208f/contract";
import endContract from "../../snapshots/b1ab2788e774af05b895f00248805cfe595c31fcb5e3e5092379f537c6b1208f/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/c5487965e8bac87fea197fc45f94c60869df4154fdd691160ef29312b94a516f/contract";
import startContract from "../../snapshots/c5487965e8bac87fea197fc45f94c60869df4154fdd691160ef29312b94a516f/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "users",
        column: {
          name: "deleted_at",
          typeSql: "TEXT",
          codecRef: { codecId: "sqlite/datetime@1" },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
