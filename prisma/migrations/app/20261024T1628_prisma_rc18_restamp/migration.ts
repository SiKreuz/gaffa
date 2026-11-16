#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/989b5f86349a20bd0764340308914c42edef61fe9a1904e464c2361756c52b17/contract";
import startContract from "../../snapshots/989b5f86349a20bd0764340308914c42edef61fe9a1904e464c2361756c52b17/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/b3d5530699b4e88ceda9b1a5c55ccc3a35064969c0a14533fc78ca600a519546/contract";
import endContract from "../../snapshots/b3d5530699b4e88ceda9b1a5c55ccc3a35064969c0a14533fc78ca600a519546/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
