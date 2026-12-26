#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/07c249197f907874ae5c13c5da230c66fabb9cfb787e298d5794b484bb7df2c8/contract";
import startContract from "../../snapshots/07c249197f907874ae5c13c5da230c66fabb9cfb787e298d5794b484bb7df2c8/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/627bca849ebce02fdf6b86dc96585fc929841a6c2ce095031f3676e724c417f4/contract";
import endContract from "../../snapshots/627bca849ebce02fdf6b86dc96585fc929841a6c2ce095031f3676e724c417f4/contract.json" with { type: "json" };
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
