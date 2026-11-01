#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/134da96eec059161a9ab7fe73ab775bb7531d11216f386df1c09313932233429/contract';
import endContract from '../../snapshots/134da96eec059161a9ab7fe73ab775bb7531d11216f386df1c09313932233429/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/ddb61224d78514edbe01970c1dd498d3ab31d25d7e89c7faf605936265b8fecc/contract';
import startContract from '../../snapshots/ddb61224d78514edbe01970c1dd498d3ab31d25d7e89c7faf605936265b8fecc/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, dataTransform } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'gig_contacts',
        column: {
          name: 'roles',
          typeSql: 'TEXT',
          default: { kind: 'literal', value: '[]' },
          codecRef: { codecId: 'sqlite/text@1' },
          nullable: false,
        },
      }),
      dataTransform({
        id: 'move-gig-contact-role',
        label: 'Move the single gig contact role into the roles list',
        table: 'gig_contacts',
        description: 'A non-empty role becomes a one-element JSON array',
        run: () =>
          `UPDATE "gig_contacts" SET "roles" = json_array(trim("role")) WHERE trim("role") <> ''`,
      }),
      this.dropColumn({ table: 'gig_contacts', column: 'role' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
