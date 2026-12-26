#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/8bcfd80610cf71ff4e0528cea95ec96a17659657dd13eca6d884448ce0195f21/contract";
import startContract from "../../snapshots/8bcfd80610cf71ff4e0528cea95ec96a17659657dd13eca6d884448ce0195f21/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/5803e01308c1c90845b302f60daa384cf0e04aa995f95e852386260a28964fc4/contract";
import endContract from "../../snapshots/5803e01308c1c90845b302f60daa384cf0e04aa995f95e852386260a28964fc4/contract.json" with { type: "json" };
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
