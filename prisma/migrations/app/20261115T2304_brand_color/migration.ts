#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/69796e32a8a3e2c2b51edd9c1283b96e44904de0f4806e690e3148946b02a609/contract";
import endContract from "../../snapshots/69796e32a8a3e2c2b51edd9c1283b96e44904de0f4806e690e3148946b02a609/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/598be212c39539cb94a7bbf05848f5f237bf519571a41662e5fbf0c020bd48bb/contract";
import startContract from "../../snapshots/598be212c39539cb94a7bbf05848f5f237bf519571a41662e5fbf0c020bd48bb/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "settings",
        column: {
          name: "brand_color",
          typeSql: "TEXT",
          default: { kind: "literal", value: "#933D83" },
          codecRef: { codecId: "sqlite/text@1" },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
