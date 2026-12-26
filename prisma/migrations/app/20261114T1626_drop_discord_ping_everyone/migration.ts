#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/c5a73ff811782542bd3d6951cc10e147f478af97527d5e3ba4295439c2bc1378/contract";
import endContract from "../../snapshots/c5a73ff811782542bd3d6951cc10e147f478af97527d5e3ba4295439c2bc1378/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/82f2bb6a2db0e16f2e295d9df8898e4a2925a84c24f380929e44af37b789cf05/contract";
import startContract from "../../snapshots/82f2bb6a2db0e16f2e295d9df8898e4a2925a84c24f380929e44af37b789cf05/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropColumn({ table: "settings", column: "discord_ping_everyone" })];
  }
}

MigrationCLI.run(import.meta.url, M);
