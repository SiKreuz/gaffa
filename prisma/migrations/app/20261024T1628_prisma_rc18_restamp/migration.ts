#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/8f97a00aa2a6ab9c45382af86b93e4dc9972a944d132305349a79484e1877634/contract";
import startContract from "../../snapshots/8f97a00aa2a6ab9c45382af86b93e4dc9972a944d132305349a79484e1877634/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/eb09b12e9725ae0424ed42b997e191754383822e3ed970cf8f36261e3b681326/contract";
import endContract from "../../snapshots/eb09b12e9725ae0424ed42b997e191754383822e3ed970cf8f36261e3b681326/contract.json" with { type: "json" };
import { Migration, MigrationCLI } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
