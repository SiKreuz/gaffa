#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/03f1b38d5c9d38c3941ebf99f758e1c88b521aa7fcae25496ba9c8278d96219f/contract";
import startContract from "../../snapshots/03f1b38d5c9d38c3941ebf99f758e1c88b521aa7fcae25496ba9c8278d96219f/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/1f81a6686e96d1e2250d49a91203d2f325867db4d2a9983c52974aae5dbcb15b/contract";
import endContract from "../../snapshots/1f81a6686e96d1e2250d49a91203d2f325867db4d2a9983c52974aae5dbcb15b/contract.json" with { type: "json" };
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
