#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/bbeefe4c703cd857670a5a876250dc5e3fcb226d49663e489ef27bada3320a5f/contract";
import endContract from "../../snapshots/bbeefe4c703cd857670a5a876250dc5e3fcb226d49663e489ef27bada3320a5f/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/49eee3b7f8702f2c6763c309bb088e2fd494c9c6108d030eb4f6d186a15d83e7/contract";
import startContract from "../../snapshots/49eee3b7f8702f2c6763c309bb088e2fd494c9c6108d030eb4f6d186a15d83e7/contract.json" with { type: "json" };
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
