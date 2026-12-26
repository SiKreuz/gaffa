#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/6d4073ac0290192ff3bb793fa0aa523dbcb7f03382e1d0e89a3c16614f5ec8fc/contract";
import endContract from "../../snapshots/6d4073ac0290192ff3bb793fa0aa523dbcb7f03382e1d0e89a3c16614f5ec8fc/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/617edf2fe3c4a63e98db8c226dd999a8a20cf677b19fe492b2abb78f97dc4360/contract";
import startContract from "../../snapshots/617edf2fe3c4a63e98db8c226dd999a8a20cf677b19fe492b2abb78f97dc4360/contract.json" with { type: "json" };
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
