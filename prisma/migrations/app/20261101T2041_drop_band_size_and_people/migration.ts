#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/4a2dcb1b2716c3ddf746f42e9e78dc96a4be897d2a241d55ac60ba5e877bef7a/contract";
import startContract from "../../snapshots/4a2dcb1b2716c3ddf746f42e9e78dc96a4be897d2a241d55ac60ba5e877bef7a/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/ddb61224d78514edbe01970c1dd498d3ab31d25d7e89c7faf605936265b8fecc/contract";
import endContract from "../../snapshots/ddb61224d78514edbe01970c1dd498d3ab31d25d7e89c7faf605936265b8fecc/contract.json" with { type: "json" };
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
