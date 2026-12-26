#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/04b6a81954b4a8eb848b73d740d50ff80bb3f5543c167ae507308f3f4ca7c679/contract";
import startContract from "../../snapshots/04b6a81954b4a8eb848b73d740d50ff80bb3f5543c167ae507308f3f4ca7c679/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/71749d923ba2a622b625e875c6e0bca5c4017da1dbdf3d78ac814b26c0684d27/contract";
import endContract from "../../snapshots/71749d923ba2a622b625e875c6e0bca5c4017da1dbdf3d78ac814b26c0684d27/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "gigs",
        column: {
          name: "house_engineer",
          typeSql: "INTEGER",
          defaultSql: "DEFAULT 0",
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
