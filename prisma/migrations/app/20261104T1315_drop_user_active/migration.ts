#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/3d12323074fc63f17bc25a35b624d8094644f9d6cd8d1a77f98ebf4bc2b0251d/contract";
import startContract from "../../snapshots/3d12323074fc63f17bc25a35b624d8094644f9d6cd8d1a77f98ebf4bc2b0251d/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/cb45c2f952a809640c13c375028fae0c253a4ddfb2c9d79e0f69f7e44bbfd9bf/contract";
import endContract from "../../snapshots/cb45c2f952a809640c13c375028fae0c253a4ddfb2c9d79e0f69f7e44bbfd9bf/contract.json" with { type: "json" };
import { Migration, MigrationCLI, dataTransform } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      dataTransform({
        id: "blocked-users-to-deleted",
        label: "Mark blocked users as deleted",
        table: "users",
        description: "A user with active = 0 gets deleted_at, which now locks them out",
        run: () =>
          `UPDATE "users" SET "deleted_at" = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE "active" = 0 AND "deleted_at" IS NULL`,
      }),
      this.dropColumn({ table: "users", column: "active" }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
