#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/adf6c552ba951466bbd606feb04f011dbd22a52c5b4253e6d6a109f58597ece7/contract";
import startContract from "../../snapshots/adf6c552ba951466bbd606feb04f011dbd22a52c5b4253e6d6a109f58597ece7/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/03f1b38d5c9d38c3941ebf99f758e1c88b521aa7fcae25496ba9c8278d96219f/contract";
import endContract from "../../snapshots/03f1b38d5c9d38c3941ebf99f758e1c88b521aa7fcae25496ba9c8278d96219f/contract.json" with { type: "json" };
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
