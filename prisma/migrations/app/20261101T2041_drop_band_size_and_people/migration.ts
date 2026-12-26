#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/18306ccbec807eaabd1d4590c46b5cd4b76e9e9ac1addd1669277a4e3da00431/contract";
import startContract from "../../snapshots/18306ccbec807eaabd1d4590c46b5cd4b76e9e9ac1addd1669277a4e3da00431/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/c56036d471352b37142aa8984e895ac38c2887797a8097fc77ed7dfa3695f080/contract";
import endContract from "../../snapshots/c56036d471352b37142aa8984e895ac38c2887797a8097fc77ed7dfa3695f080/contract.json" with { type: "json" };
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
