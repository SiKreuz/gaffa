#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/f14c6a791cd730d8634e956e499e61f77390f334756e0715c8be4889f523bf81/contract";
import startContract from "../../snapshots/f14c6a791cd730d8634e956e499e61f77390f334756e0715c8be4889f523bf81/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/242012105303ba7a08108f7f8042bf582a71e7e0446db033ea0093324d4ad547/contract";
import endContract from "../../snapshots/242012105303ba7a08108f7f8042bf582a71e7e0446db033ea0093324d4ad547/contract.json" with { type: "json" };
import { Migration, MigrationCLI, dataTransform } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "gigs",
        column: {
          name: "request_announced_at",
          typeSql: "TEXT",
          codecRef: { codecId: "sqlite/datetime@1" },
          nullable: true,
        },
      }),
      dataTransform({
        id: "request-announced-existing-gigs",
        label: "Treat existing gigs as already announced",
        table: "gigs",
        description: "Gigs created before request pings existed never show the request as unsent",
        run: () => `UPDATE "gigs" SET "request_announced_at" = "created_at"`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
