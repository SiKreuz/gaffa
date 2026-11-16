#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/470c579e43b478a97b53b3f3d40cca3fc2100bdfefd9abd9a801d020310869e3/contract";
import endContract from "../../snapshots/470c579e43b478a97b53b3f3d40cca3fc2100bdfefd9abd9a801d020310869e3/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/5ef3364c6b8303a260e65875c5c777a56711c94751b2f6cbcc33d21eec1e283d/contract";
import startContract from "../../snapshots/5ef3364c6b8303a260e65875c5c777a56711c94751b2f6cbcc33d21eec1e283d/contract.json" with { type: "json" };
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
