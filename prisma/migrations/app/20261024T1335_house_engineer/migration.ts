#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/83bb5121c4aa7f2248625195a0e49640aac393163b9329f5e5cb24013c194b31/contract";
import startContract from "../../snapshots/83bb5121c4aa7f2248625195a0e49640aac393163b9329f5e5cb24013c194b31/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/368b6bdc26f71ddb1c751a51be924c0069b3135cea170960bdb419983176565f/contract";
import endContract from "../../snapshots/368b6bdc26f71ddb1c751a51be924c0069b3135cea170960bdb419983176565f/contract.json" with { type: "json" };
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
