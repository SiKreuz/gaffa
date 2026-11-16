#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/79c8fbdc68eb5cb18b720d42858dddedf3a964ee56e2dd9f72e0a58d1a3e6b21/contract";
import startContract from "../../snapshots/79c8fbdc68eb5cb18b720d42858dddedf3a964ee56e2dd9f72e0a58d1a3e6b21/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/9ffb568376f009e2d2a480a92575d81c1cb9eb24d1a467f6c95d2afbdf15fc7d/contract";
import endContract from "../../snapshots/9ffb568376f009e2d2a480a92575d81c1cb9eb24d1a467f6c95d2afbdf15fc7d/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "gigs",
        column: {
          name: "request_message_id",
          typeSql: "TEXT",
          codecRef: { codecId: "sqlite/text@1" },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
