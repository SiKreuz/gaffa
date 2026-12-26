#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/69796e32a8a3e2c2b51edd9c1283b96e44904de0f4806e690e3148946b02a609/contract";
import startContract from "../../snapshots/69796e32a8a3e2c2b51edd9c1283b96e44904de0f4806e690e3148946b02a609/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/ac44ce6fa48c959a9535d003a491b3cab54c0014fe00b88384cc6b2cf49c4482/contract";
import endContract from "../../snapshots/ac44ce6fa48c959a9535d003a491b3cab54c0014fe00b88384cc6b2cf49c4482/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "settings",
        column: {
          name: "logo_file",
          typeSql: "TEXT",
          codecRef: { codecId: "sqlite/text@1" },
          nullable: true,
        },
      }),
      this.addColumn({
        table: "settings",
        column: {
          name: "logo_version",
          typeSql: "INTEGER",
          default: { kind: "literal", value: "0" },
          codecRef: { codecId: "sqlite/integer@1" },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
