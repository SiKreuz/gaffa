#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/7bc26af0723e003ba6166f0646a650bf34feff703a0b89600093f78ca8d404a0/contract";
import startContract from "../../snapshots/7bc26af0723e003ba6166f0646a650bf34feff703a0b89600093f78ca8d404a0/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/f6d245d7342851f2c1f3cb475cc601316866ef5e3352e27522ace9bb10ef6d52/contract";
import endContract from "../../snapshots/f6d245d7342851f2c1f3cb475cc601316866ef5e3352e27522ace9bb10ef6d52/contract.json" with { type: "json" };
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
