#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/2c6e252aba0c917965f5dec43c4fdf1bdfffe3047f84abc33eec90987edac7f6/contract';
import endContract from '../../snapshots/2c6e252aba0c917965f5dec43c4fdf1bdfffe3047f84abc33eec90987edac7f6/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/bfb2bb009f23880a160e9b253a2ab469093495c95ea1945a25ea1e8731b9c0be/contract';
import startContract from '../../snapshots/bfb2bb009f23880a160e9b253a2ab469093495c95ea1945a25ea1e8731b9c0be/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'lodgings',
        column: {
          name: 'lat',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
      this.addColumn({
        table: 'lodgings',
        column: {
          name: 'lon',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
