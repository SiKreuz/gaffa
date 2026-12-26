#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/3f65c0d9f8f6f2bafb0c177583cf2da4317ac64234d5aa792143770b4cd71b05/contract";
import startContract from "../../snapshots/3f65c0d9f8f6f2bafb0c177583cf2da4317ac64234d5aa792143770b4cd71b05/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/131a69e4a4d0c69a5e2f1a83552a421d130aacb0be17a47edbc7229ed2d559f1/contract";
import endContract from "../../snapshots/131a69e4a4d0c69a5e2f1a83552a421d130aacb0be17a47edbc7229ed2d559f1/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "settings",
        column: {
          name: "logo_file",
          typeSql: "TEXT",
          codecRef: { codecId: "sqlite/text@1" },
          nullable: true,
        },
      }),
      this.addColumn({
        table: "settings",
        column: {
          name: "logo_version",
          typeSql: "INTEGER",
          default: { kind: "literal", value: "0" },
          codecRef: { codecId: "sqlite/integer@1" },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
