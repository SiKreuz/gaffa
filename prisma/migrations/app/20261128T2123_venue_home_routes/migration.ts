#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/294480d99171fd1ba053e3743cc8d17f1bc8fe79e8d74ae29e1e7a52a3e740e2/contract';
import startContract from '../../snapshots/294480d99171fd1ba053e3743cc8d17f1bc8fe79e8d74ae29e1e7a52a3e740e2/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/bfb2bb009f23880a160e9b253a2ab469093495c95ea1945a25ea1e8731b9c0be/contract';
import endContract from '../../snapshots/bfb2bb009f23880a160e9b253a2ab469093495c95ea1945a25ea1e8731b9c0be/contract.json' with { type: 'json' };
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
