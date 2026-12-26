#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/6fb9631de8b6a0f223c8eba9a99dc6f09d30fc8ab70823554746e31d6434bdbc/contract";
import startContract from "../../snapshots/6fb9631de8b6a0f223c8eba9a99dc6f09d30fc8ab70823554746e31d6434bdbc/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/4c087e1bf20dabd1483322002b30f6619edc8de8a53bea6734138828fca935b1/contract";
import endContract from "../../snapshots/4c087e1bf20dabd1483322002b30f6619edc8de8a53bea6734138828fca935b1/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropColumn({ table: "gigs", column: "people" }),
      this.dropColumn({ table: "settings", column: "band_size" }),
      this.dropColumn({ table: "tours", column: "people" }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
