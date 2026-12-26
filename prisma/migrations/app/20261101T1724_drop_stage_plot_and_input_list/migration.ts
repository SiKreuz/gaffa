#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/15c6ac5f8485dd1d3189e921e6bfe1b76b9dd8705d74f74327131d8904d7eb32/contract";
import endContract from "../../snapshots/15c6ac5f8485dd1d3189e921e6bfe1b76b9dd8705d74f74327131d8904d7eb32/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/9468686c90cde5b825288dcb0cb701b0d5f98ecccd6d4167406735131bd61d03/contract";
import startContract from "../../snapshots/9468686c90cde5b825288dcb0cb701b0d5f98ecccd6d4167406735131bd61d03/contract.json" with { type: "json" };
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
