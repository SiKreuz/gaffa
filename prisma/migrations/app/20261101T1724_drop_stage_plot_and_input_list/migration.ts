#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/cbc0559178416ad163319d3547b42d2400cce4d5e3048bae1b41d7b8167db5ab/contract";
import endContract from "../../snapshots/cbc0559178416ad163319d3547b42d2400cce4d5e3048bae1b41d7b8167db5ab/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/e080bc578daafb3f3c5a79aef0f45da21100f20b3fd4f9e214cb0cdb2b690f1c/contract";
import startContract from "../../snapshots/e080bc578daafb3f3c5a79aef0f45da21100f20b3fd4f9e214cb0cdb2b690f1c/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropColumn({ table: "gigs", column: "input_list_sent" }),
      this.dropColumn({ table: "gigs", column: "stage_plot_sent" }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
