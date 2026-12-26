#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/0680fc3236da82f74d606fd3e277f593fa28cfdc5154ac5cff152f766afee0bb/contract";
import startContract from "../../snapshots/0680fc3236da82f74d606fd3e277f593fa28cfdc5154ac5cff152f766afee0bb/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/82f2bb6a2db0e16f2e295d9df8898e4a2925a84c24f380929e44af37b789cf05/contract";
import endContract from "../../snapshots/82f2bb6a2db0e16f2e295d9df8898e4a2925a84c24f380929e44af37b789cf05/contract.json" with { type: "json" };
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
