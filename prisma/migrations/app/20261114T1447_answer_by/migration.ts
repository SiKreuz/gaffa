#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/adf6c552ba951466bbd606feb04f011dbd22a52c5b4253e6d6a109f58597ece7/contract";
import endContract from "../../snapshots/adf6c552ba951466bbd606feb04f011dbd22a52c5b4253e6d6a109f58597ece7/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/a928716606f2dbf6cc07c423315b3981da3aae764186998975c7bd9112073fd6/contract";
import startContract from "../../snapshots/a928716606f2dbf6cc07c423315b3981da3aae764186998975c7bd9112073fd6/contract.json" with { type: "json" };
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
