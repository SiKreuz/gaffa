#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/957ed386530d3e8435eed69afc078bc09dc590919d450465cdfd24976c51003e/contract";
import startContract from "../../snapshots/957ed386530d3e8435eed69afc078bc09dc590919d450465cdfd24976c51003e/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/a928716606f2dbf6cc07c423315b3981da3aae764186998975c7bd9112073fd6/contract";
import endContract from "../../snapshots/a928716606f2dbf6cc07c423315b3981da3aae764186998975c7bd9112073fd6/contract.json" with { type: "json" };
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
