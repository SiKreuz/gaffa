#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/27dfc1df22a3a238448c595d9c4b8153278c4b8f2cee2e481e1555deace8e632/contract";
import endContract from "../../snapshots/27dfc1df22a3a238448c595d9c4b8153278c4b8f2cee2e481e1555deace8e632/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/80165e96b91aa60d890eae784f7825891f0fb76f84cf2212eae8ee0748f28b1a/contract";
import startContract from "../../snapshots/80165e96b91aa60d890eae784f7825891f0fb76f84cf2212eae8ee0748f28b1a/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "settings",
        column: {
          name: "band_name",
          typeSql: "TEXT",
          default: { kind: "literal", value: "twiceasmad" },
          codecRef: { codecId: "sqlite/text@1" },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
