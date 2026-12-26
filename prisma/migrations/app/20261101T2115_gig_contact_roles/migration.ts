#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/07c249197f907874ae5c13c5da230c66fabb9cfb787e298d5794b484bb7df2c8/contract";
import endContract from "../../snapshots/07c249197f907874ae5c13c5da230c66fabb9cfb787e298d5794b484bb7df2c8/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/4c087e1bf20dabd1483322002b30f6619edc8de8a53bea6734138828fca935b1/contract";
import startContract from "../../snapshots/4c087e1bf20dabd1483322002b30f6619edc8de8a53bea6734138828fca935b1/contract.json" with { type: "json" };
import { Migration, MigrationCLI, dataTransform } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "gig_contacts",
        column: {
          name: "roles",
          typeSql: "TEXT",
          default: { kind: "literal", value: "[]" },
          codecRef: { codecId: "sqlite/text@1" },
          nullable: false,
        },
      }),
      dataTransform({
        id: "move-gig-contact-role",
        label: "Move the single gig contact role into the roles list",
        table: "gig_contacts",
        description: "A non-empty role becomes a one-element JSON array",
        run: () =>
          `UPDATE "gig_contacts" SET "roles" = json_array(trim("role")) WHERE trim("role") <> ''`,
      }),
      this.dropColumn({ table: "gig_contacts", column: "role" }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
