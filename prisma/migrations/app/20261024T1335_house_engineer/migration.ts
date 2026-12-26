#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/2484664bcfd9485d4fa296a0b02811910331e1724954f2a3637fa7556dfa664b/contract";
import startContract from "../../snapshots/2484664bcfd9485d4fa296a0b02811910331e1724954f2a3637fa7556dfa664b/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/40e18fbf041ce489913a630f53e5e02c11cc5d4713b528be82b9085d139eef7b/contract";
import endContract from "../../snapshots/40e18fbf041ce489913a630f53e5e02c11cc5d4713b528be82b9085d139eef7b/contract.json" with { type: "json" };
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
