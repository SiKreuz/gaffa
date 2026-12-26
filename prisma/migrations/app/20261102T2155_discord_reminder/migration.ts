#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/017dba7067065047d96f8c6571fec972fd5c7284f85207b37d503c528b7a3d32/contract";
import startContract from "../../snapshots/017dba7067065047d96f8c6571fec972fd5c7284f85207b37d503c528b7a3d32/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/c5487965e8bac87fea197fc45f94c60869df4154fdd691160ef29312b94a516f/contract";
import endContract from "../../snapshots/c5487965e8bac87fea197fc45f94c60869df4154fdd691160ef29312b94a516f/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "gigs",
        column: {
          name: "announced_at",
          typeSql: "TEXT",
          codecRef: { codecId: "sqlite/datetime@1" },
          nullable: true,
        },
      }),
      this.addColumn({
        table: "settings",
        column: {
          name: "discord_locale",
          typeSql: "TEXT",
          default: { kind: "literal", value: "de" },
          codecRef: { codecId: "sqlite/text@1" },
          nullable: false,
        },
      }),
      this.addColumn({
        table: "settings",
        column: {
          name: "discord_webhook_url",
          typeSql: "TEXT",
          default: { kind: "literal", value: "" },
          codecRef: { codecId: "sqlite/text@1" },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
