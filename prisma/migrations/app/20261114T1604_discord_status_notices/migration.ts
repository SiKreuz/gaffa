#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/9ffb568376f009e2d2a480a92575d81c1cb9eb24d1a467f6c95d2afbdf15fc7d/contract";
import startContract from "../../snapshots/9ffb568376f009e2d2a480a92575d81c1cb9eb24d1a467f6c95d2afbdf15fc7d/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/ce50f6729bfef2fa5000bdf05a8430bea90591cabbfff08d15ffe8abc36162a9/contract";
import endContract from "../../snapshots/ce50f6729bfef2fa5000bdf05a8430bea90591cabbfff08d15ffe8abc36162a9/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "settings",
        column: {
          name: "discord_notice_cancelled",
          typeSql: "INTEGER",
          default: { kind: "literal", value: "1" },
          codecRef: { codecId: "sqlite/integer@1" },
          nullable: false,
        },
      }),
      this.addColumn({
        table: "settings",
        column: {
          name: "discord_notice_confirmed",
          typeSql: "INTEGER",
          default: { kind: "literal", value: "1" },
          codecRef: { codecId: "sqlite/integer@1" },
          nullable: false,
        },
      }),
      this.addColumn({
        table: "settings",
        column: {
          name: "discord_notice_declined",
          typeSql: "INTEGER",
          default: { kind: "literal", value: "1" },
          codecRef: { codecId: "sqlite/integer@1" },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
