#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/1f81a6686e96d1e2250d49a91203d2f325867db4d2a9983c52974aae5dbcb15b/contract";
import startContract from "../../snapshots/1f81a6686e96d1e2250d49a91203d2f325867db4d2a9983c52974aae5dbcb15b/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/0680fc3236da82f74d606fd3e277f593fa28cfdc5154ac5cff152f766afee0bb/contract";
import endContract from "../../snapshots/0680fc3236da82f74d606fd3e277f593fa28cfdc5154ac5cff152f766afee0bb/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "gigs",
        column: {
          name: "request_message_id",
          typeSql: "TEXT",
          codecRef: { codecId: "sqlite/text@1" },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
