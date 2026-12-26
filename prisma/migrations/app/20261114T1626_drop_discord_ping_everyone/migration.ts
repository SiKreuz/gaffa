#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/9f471effd3ba563962bbb27305d40d2f7a82500d1e38e77a1b193c162fe58449/contract";
import endContract from "../../snapshots/9f471effd3ba563962bbb27305d40d2f7a82500d1e38e77a1b193c162fe58449/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/824ed31d3411c88500d31778a50bcd5562691e6caff5756fc832441d1159c242/contract";
import startContract from "../../snapshots/824ed31d3411c88500d31778a50bcd5562691e6caff5756fc832441d1159c242/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropColumn({ table: "settings", column: "discord_ping_everyone" })];
  }
}

MigrationCLI.run(import.meta.url, M);
