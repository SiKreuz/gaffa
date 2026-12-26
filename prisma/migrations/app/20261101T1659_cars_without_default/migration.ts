#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/6b3c2f60deabc7d5ec8893457112b0c3f78ede19609f6a16581036b4cd684758/contract";
import startContract from "../../snapshots/6b3c2f60deabc7d5ec8893457112b0c3f78ede19609f6a16581036b4cd684758/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/6e5f1f4be45860dbd961b9307092f471cf66d43b4f1033686704a8a3621efa69/contract";
import endContract from "../../snapshots/6e5f1f4be45860dbd961b9307092f471cf66d43b4f1033686704a8a3621efa69/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropColumn({ table: "cars", column: "standard" })];
  }
}

MigrationCLI.run(import.meta.url, M);
