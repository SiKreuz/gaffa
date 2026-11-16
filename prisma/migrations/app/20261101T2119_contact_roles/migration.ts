#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/134da96eec059161a9ab7fe73ab775bb7531d11216f386df1c09313932233429/contract";
import startContract from "../../snapshots/134da96eec059161a9ab7fe73ab775bb7531d11216f386df1c09313932233429/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/77751c5fae2a463680a9af99711755654e887eb4d1b72cca7e28b6b08266447d/contract";
import endContract from "../../snapshots/77751c5fae2a463680a9af99711755654e887eb4d1b72cca7e28b6b08266447d/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "contacts",
        column: {
          name: "roles",
          typeSql: "TEXT",
          default: { kind: "literal", value: "[]" },
          codecRef: { codecId: "sqlite/text@1" },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
