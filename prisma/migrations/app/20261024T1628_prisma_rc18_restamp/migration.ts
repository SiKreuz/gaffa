#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/5f01ab92c0d9becac20c9484af8e69985fe5012931661e839745d901c81cacab/contract";
import startContract from "../../snapshots/5f01ab92c0d9becac20c9484af8e69985fe5012931661e839745d901c81cacab/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/52cc94f4b94acb785df41b4581a1c7e05551d32ef6daa06394d10f9271f5cba9/contract";
import endContract from "../../snapshots/52cc94f4b94acb785df41b4581a1c7e05551d32ef6daa06394d10f9271f5cba9/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
