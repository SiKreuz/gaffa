#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/9ac85b2ea799f64d232928d2170232a98e515d2a55740a65f74b62b2b6179749/contract';
import startContract from '../../snapshots/9ac85b2ea799f64d232928d2170232a98e515d2a55740a65f74b62b2b6179749/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/c97b28f7773925836ac969c51743c1b86081ac918c88d9a8639720d4cd2efae2/contract';
import endContract from '../../snapshots/c97b28f7773925836ac969c51743c1b86081ac918c88d9a8639720d4cd2efae2/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'venues',
        column: {
          name: 'from_home_km',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
      this.addColumn({
        table: 'venues',
        column: {
          name: 'from_home_min',
          typeSql: 'INTEGER',
          codecRef: { codecId: 'sqlite/integer@1' },
          nullable: true,
        },
      }),
      this.addColumn({
        table: 'venues',
        column: {
          name: 'to_home_km',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
      this.addColumn({
        table: 'venues',
        column: {
          name: 'to_home_min',
          typeSql: 'INTEGER',
          codecRef: { codecId: 'sqlite/integer@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
