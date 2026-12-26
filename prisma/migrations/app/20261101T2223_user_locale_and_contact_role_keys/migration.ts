#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/017dba7067065047d96f8c6571fec972fd5c7284f85207b37d503c528b7a3d32/contract";
import endContract from "../../snapshots/017dba7067065047d96f8c6571fec972fd5c7284f85207b37d503c528b7a3d32/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/4f5f120cb4aa4915674c35a39f3fedef5427a0200f267a0046583681e5f0feeb/contract";
import startContract from "../../snapshots/4f5f120cb4aa4915674c35a39f3fedef5427a0200f267a0046583681e5f0feeb/contract.json" with { type: "json" };
import { Migration, MigrationCLI, dataTransform } from "@prisma/orm-sqlite/migration";

const roleKey = `CASE lower(trim("value")) WHEN 'veranstalter' THEN 'organizer' WHEN 'booker' THEN 'booker' WHEN 'ansprechpartner vor ort' THEN 'onSite' WHEN 'technik' THEN 'tech' WHEN 'promoter' THEN 'promoter' ELSE "value" END`;

function rolesToKeys(table: string): string {
  return `UPDATE "${table}" SET "roles" = (SELECT json_group_array(${roleKey}) FROM (SELECT "value" FROM json_each("${table}"."roles") ORDER BY "key")) WHERE json_array_length("roles") > 0`;
}

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: "users",
        column: {
          name: "locale",
          typeSql: "TEXT",
          codecRef: { codecId: "sqlite/text@1" },
          nullable: true,
        },
      }),
      dataTransform({
        id: "contact-roles-to-keys",
        label: "Store known contact roles as keys",
        table: "contacts",
        description: "Default roles equal to a German label become their English key",
        run: () => rolesToKeys("contacts"),
      }),
      dataTransform({
        id: "gig-contact-roles-to-keys",
        label: "Store known gig contact roles as keys",
        table: "gig_contacts",
        description: "Gig contact roles equal to a German label become their English key",
        run: () => rolesToKeys("gig_contacts"),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
