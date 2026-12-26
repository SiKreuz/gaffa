#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/242012105303ba7a08108f7f8042bf582a71e7e0446db033ea0093324d4ad547/contract";
import startContract from "../../snapshots/242012105303ba7a08108f7f8042bf582a71e7e0446db033ea0093324d4ad547/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/8bcfd80610cf71ff4e0528cea95ec96a17659657dd13eca6d884448ce0195f21/contract";
import endContract from "../../snapshots/8bcfd80610cf71ff4e0528cea95ec96a17659657dd13eca6d884448ce0195f21/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "gigs",
        column: {
          name: "answer_reminder_sent_at",
          typeSql: "TEXT",
          codecRef: { codecId: "sqlite/datetime@1" },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
