#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/598be212c39539cb94a7bbf05848f5f237bf519571a41662e5fbf0c020bd48bb/contract";
import endContract from "../../snapshots/598be212c39539cb94a7bbf05848f5f237bf519571a41662e5fbf0c020bd48bb/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/ab82cf7acba419f6d721464102efb24b6e3fa99b1f4eceea1a0111481969b46e/contract";
import startContract from "../../snapshots/ab82cf7acba419f6d721464102efb24b6e3fa99b1f4eceea1a0111481969b46e/contract.json" with { type: "json" };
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
