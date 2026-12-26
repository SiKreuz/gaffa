#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/b1ab2788e774af05b895f00248805cfe595c31fcb5e3e5092379f537c6b1208f/contract";
import startContract from "../../snapshots/b1ab2788e774af05b895f00248805cfe595c31fcb5e3e5092379f537c6b1208f/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/276af758b1175e1e4beb011c2aefa34042ba8263fb7cbd3bdfeb3dc87aedc235/contract";
import endContract from "../../snapshots/276af758b1175e1e4beb011c2aefa34042ba8263fb7cbd3bdfeb3dc87aedc235/contract.json" with { type: "json" };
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
