#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/bf235d5843514dd6b3c4930b550619f56321b504061d139a6d91665e05de3b5e/contract";
import endContract from "../../snapshots/bf235d5843514dd6b3c4930b550619f56321b504061d139a6d91665e05de3b5e/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/c56036d471352b37142aa8984e895ac38c2887797a8097fc77ed7dfa3695f080/contract";
import startContract from "../../snapshots/c56036d471352b37142aa8984e895ac38c2887797a8097fc77ed7dfa3695f080/contract.json" with { type: "json" };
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
