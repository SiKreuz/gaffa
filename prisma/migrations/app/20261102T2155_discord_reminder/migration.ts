#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/f293daa589e5154c0fef13420ae2b7653027356e153d263e8d4092f60f39f56a/contract";
import startContract from "../../snapshots/f293daa589e5154c0fef13420ae2b7653027356e153d263e8d4092f60f39f56a/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/692f17d4a7cf128befefdfdb3c0fbc61b64a3d9a522f2b3b5656831cf64ca279/contract";
import endContract from "../../snapshots/692f17d4a7cf128befefdfdb3c0fbc61b64a3d9a522f2b3b5656831cf64ca279/contract.json" with { type: "json" };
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
