#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/2de18799d47ebb1647bbdfbee438cecf1faa5afd7b655cd97396fcf91ee84161/contract";
import endContract from "../../snapshots/2de18799d47ebb1647bbdfbee438cecf1faa5afd7b655cd97396fcf91ee84161/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/692f17d4a7cf128befefdfdb3c0fbc61b64a3d9a522f2b3b5656831cf64ca279/contract";
import startContract from "../../snapshots/692f17d4a7cf128befefdfdb3c0fbc61b64a3d9a522f2b3b5656831cf64ca279/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "users",
        column: {
          name: "deleted_at",
          typeSql: "TEXT",
          codecRef: { codecId: "sqlite/datetime@1" },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
