#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/25433f96931301d1b85d30286cfde066307cc078d817645073a6516e00fb77fb/contract";
import endContract from "../../snapshots/25433f96931301d1b85d30286cfde066307cc078d817645073a6516e00fb77fb/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/70f1a1f3c1a23ba4174ff145ce8a9f820191ad7a92b58a1253889eaaae33660a/contract";
import startContract from "../../snapshots/70f1a1f3c1a23ba4174ff145ce8a9f820191ad7a92b58a1253889eaaae33660a/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "settings",
        column: {
          name: "discord_reminder_days",
          typeSql: "INTEGER",
          default: { kind: "literal", value: "7" },
          codecRef: { codecId: "sqlite/integer@1" },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
