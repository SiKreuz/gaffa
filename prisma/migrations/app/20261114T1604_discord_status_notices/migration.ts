#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/5803e01308c1c90845b302f60daa384cf0e04aa995f95e852386260a28964fc4/contract";
import startContract from "../../snapshots/5803e01308c1c90845b302f60daa384cf0e04aa995f95e852386260a28964fc4/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/824ed31d3411c88500d31778a50bcd5562691e6caff5756fc832441d1159c242/contract";
import endContract from "../../snapshots/824ed31d3411c88500d31778a50bcd5562691e6caff5756fc832441d1159c242/contract.json" with { type: "json" };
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
