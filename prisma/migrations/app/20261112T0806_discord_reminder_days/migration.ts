#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/18d2c8e380f9d33e4f194713b9125d03001ea4b7d39ff9009d396301ce835ad0/contract";
import endContract from "../../snapshots/18d2c8e380f9d33e4f194713b9125d03001ea4b7d39ff9009d396301ce835ad0/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/b4f3aa4c402124f4fa001e4cfc06d8a05b7d58ee70157b5e240f281c96ec2ffd/contract";
import startContract from "../../snapshots/b4f3aa4c402124f4fa001e4cfc06d8a05b7d58ee70157b5e240f281c96ec2ffd/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "settings",
        column: {
          name: "discord_reminder_days",
          typeSql: "INTEGER",
          default: { kind: "literal", value: "7" },
          codecRef: { codecId: "sqlite/integer@1" },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
