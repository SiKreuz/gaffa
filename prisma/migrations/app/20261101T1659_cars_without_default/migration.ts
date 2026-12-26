#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/5446e6119638a0995a41b8f4bc22297903d7bfeecb3d9bdcc016093885db8bb5/contract";
import startContract from "../../snapshots/5446e6119638a0995a41b8f4bc22297903d7bfeecb3d9bdcc016093885db8bb5/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/d87eca5fa7f7587bf8dd3ec439ddb4d9bc5efadf29269ccca063517c650635be/contract";
import endContract from "../../snapshots/d87eca5fa7f7587bf8dd3ec439ddb4d9bc5efadf29269ccca063517c650635be/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropColumn({ table: "cars", column: "standard" })];
  }
}

MigrationCLI.run(import.meta.url, M);
