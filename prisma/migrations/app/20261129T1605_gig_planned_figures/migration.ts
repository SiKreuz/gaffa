#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/2c6e252aba0c917965f5dec43c4fdf1bdfffe3047f84abc33eec90987edac7f6/contract';
import startContract from '../../snapshots/2c6e252aba0c917965f5dec43c4fdf1bdfffe3047f84abc33eec90987edac7f6/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/fc6dde8e65d15cbfef43ab0532e8eb87207e690e8963cf5e8df7d18ce7ed1f00/contract';
import endContract from '../../snapshots/fc6dde8e65d15cbfef43ab0532e8eb87207e690e8963cf5e8df7d18ce7ed1f00/contract.json' with { type: 'json' };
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
