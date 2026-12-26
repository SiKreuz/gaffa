#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/d13cad822c86bec6c5ac5291db662876f44afa0566c7240dde91b68b4d037952/contract";
import startContract from "../../snapshots/d13cad822c86bec6c5ac5291db662876f44afa0566c7240dde91b68b4d037952/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/87b331c14c0e92ab9c122c20b8603b689421652bdc35e2dc614c9de4aa3c6939/contract";
import endContract from "../../snapshots/87b331c14c0e92ab9c122c20b8603b689421652bdc35e2dc614c9de4aa3c6939/contract.json" with { type: "json" };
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
