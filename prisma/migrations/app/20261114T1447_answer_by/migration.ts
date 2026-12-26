#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/f14c6a791cd730d8634e956e499e61f77390f334756e0715c8be4889f523bf81/contract";
import endContract from "../../snapshots/f14c6a791cd730d8634e956e499e61f77390f334756e0715c8be4889f523bf81/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/3b20d508dac994cd0c1a62174ff1621b26e4ef12e2fab3cc38026d53563607e1/contract";
import startContract from "../../snapshots/3b20d508dac994cd0c1a62174ff1621b26e4ef12e2fab3cc38026d53563607e1/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "gigs",
        column: {
          name: "answer_by",
          typeSql: "TEXT",
          codecRef: { codecId: "sqlite/text@1" },
          nullable: true,
        },
      }),
      this.addColumn({
        table: "settings",
        column: {
          name: "answer_days",
          typeSql: "INTEGER",
          codecRef: { codecId: "sqlite/integer@1" },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
