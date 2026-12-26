#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/227c666071c56568a2ef8532f435eec794cd8641900faaf0338879e10d469e77/contract';
import startContract from '../../snapshots/227c666071c56568a2ef8532f435eec794cd8641900faaf0338879e10d469e77/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/b2921bf8df42fa9a366a41df0126e206a3670b0423813ae2592e2e9c6461f84c/contract';
import endContract from '../../snapshots/b2921bf8df42fa9a366a41df0126e206a3670b0423813ae2592e2e9c6461f84c/contract.json' with { type: 'json' };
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
