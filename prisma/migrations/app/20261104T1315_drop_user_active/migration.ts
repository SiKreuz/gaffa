#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/2de18799d47ebb1647bbdfbee438cecf1faa5afd7b655cd97396fcf91ee84161/contract";
import startContract from "../../snapshots/2de18799d47ebb1647bbdfbee438cecf1faa5afd7b655cd97396fcf91ee84161/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/7843d282120cbfdb4d6537092abaa5c44be36e896e622174e86805930075d1e4/contract";
import endContract from "../../snapshots/7843d282120cbfdb4d6537092abaa5c44be36e896e622174e86805930075d1e4/contract.json" with { type: "json" };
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
