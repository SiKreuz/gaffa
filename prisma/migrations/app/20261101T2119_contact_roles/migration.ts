#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/bf235d5843514dd6b3c4930b550619f56321b504061d139a6d91665e05de3b5e/contract";
import startContract from "../../snapshots/bf235d5843514dd6b3c4930b550619f56321b504061d139a6d91665e05de3b5e/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/bd3a9b0c4433af010ee6cc1d7c15587ce28a5f69eb3de1e5bcf8c9485c7b0d03/contract";
import endContract from "../../snapshots/bd3a9b0c4433af010ee6cc1d7c15587ce28a5f69eb3de1e5bcf8c9485c7b0d03/contract.json" with { type: "json" };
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
