#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/1530c30548dda95db78a11e3886ea24889d4f9bb43aa6ece631689cacd842ecd/contract';
import startContract from '../../snapshots/1530c30548dda95db78a11e3886ea24889d4f9bb43aa6ece631689cacd842ecd/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/64a44c7006d776dc399f84f328d60e38457d0f582295f177fdd3c07338f8892a/contract';
import endContract from '../../snapshots/64a44c7006d776dc399f84f328d60e38457d0f582295f177fdd3c07338f8892a/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'planned_at',
          typeSql: 'TEXT',
          codecRef: { codecId: 'sqlite/datetime@1' },
          nullable: true,
        },
      }),
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'planned_income',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'planned_people',
          typeSql: 'INTEGER',
          codecRef: { codecId: 'sqlite/integer@1' },
          nullable: true,
        },
      }),
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'planned_travel',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
