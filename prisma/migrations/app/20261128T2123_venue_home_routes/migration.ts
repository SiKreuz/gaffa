#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/e3f203112f0346f7e1ed95b425d9dd2f51eefd835987421a0c29060732b99f58/contract';
import startContract from '../../snapshots/e3f203112f0346f7e1ed95b425d9dd2f51eefd835987421a0c29060732b99f58/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/13b1711603b4d2a90875109905f2cb3a695e82c20daf20c495a2cc590ad0eb11/contract';
import endContract from '../../snapshots/13b1711603b4d2a90875109905f2cb3a695e82c20daf20c495a2cc590ad0eb11/contract.json' with { type: 'json' };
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
