#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/0f757d6f1af571f643321ff3694b7e216fce168fc760ffffa14e543896213173/contract';
import endContract from '../../snapshots/0f757d6f1af571f643321ff3694b7e216fce168fc760ffffa14e543896213173/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/3fc8d8e48377e8ac12b55cb3110c3e8be0c585d9cf684b52cc996b5e8f06c4ac/contract';
import startContract from '../../snapshots/3fc8d8e48377e8ac12b55cb3110c3e8be0c585d9cf684b52cc996b5e8f06c4ac/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'settings',
        column: {
          name: 'band_cut_percent',
          typeSql: 'REAL',
          default: { kind: 'literal', value: 0 },
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: false,
        },
      }),
      this.addColumn({
        table: 'settings',
        column: {
          name: 'engineer_minimum',
          typeSql: 'REAL',
          default: { kind: 'literal', value: 0 },
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
