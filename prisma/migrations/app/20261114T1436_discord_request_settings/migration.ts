#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/0b85665d6b3ebf63b314a3db3bda7a644cb9adf5828c3e069b4c61e9fb63215e/contract";
import startContract from "../../snapshots/0b85665d6b3ebf63b314a3db3bda7a644cb9adf5828c3e069b4c61e9fb63215e/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/3b20d508dac994cd0c1a62174ff1621b26e4ef12e2fab3cc38026d53563607e1/contract";
import endContract from "../../snapshots/3b20d508dac994cd0c1a62174ff1621b26e4ef12e2fab3cc38026d53563607e1/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "settings",
        column: {
          name: "discord_answer_reminder",
          typeSql: "INTEGER",
          default: { kind: "literal", value: "1" },
          codecRef: { codecId: "sqlite/integer@1" },
          nullable: false,
        },
      }),
      this.addColumn({
        table: "settings",
        column: {
          name: "discord_answer_reminder_days",
          typeSql: "INTEGER",
          default: { kind: "literal", value: "2" },
          codecRef: { codecId: "sqlite/integer@1" },
          nullable: false,
        },
      }),
      this.addColumn({
        table: "settings",
        column: {
          name: "discord_ping_everyone",
          typeSql: "INTEGER",
          default: { kind: "literal", value: "0" },
          codecRef: { codecId: "sqlite/integer@1" },
          nullable: false,
        },
      }),
      this.addColumn({
        table: "settings",
        column: {
          name: "discord_request_ping",
          typeSql: "INTEGER",
          default: { kind: "literal", value: "1" },
          codecRef: { codecId: "sqlite/integer@1" },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
