#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/3f65c0d9f8f6f2bafb0c177583cf2da4317ac64234d5aa792143770b4cd71b05/contract";
import endContract from "../../snapshots/3f65c0d9f8f6f2bafb0c177583cf2da4317ac64234d5aa792143770b4cd71b05/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/27dfc1df22a3a238448c595d9c4b8153278c4b8f2cee2e481e1555deace8e632/contract";
import startContract from "../../snapshots/27dfc1df22a3a238448c595d9c4b8153278c4b8f2cee2e481e1555deace8e632/contract.json" with { type: "json" };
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
