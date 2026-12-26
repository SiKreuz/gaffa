#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/227c666071c56568a2ef8532f435eec794cd8641900faaf0338879e10d469e77/contract';
import endContract from '../../snapshots/227c666071c56568a2ef8532f435eec794cd8641900faaf0338879e10d469e77/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/13b1711603b4d2a90875109905f2cb3a695e82c20daf20c495a2cc590ad0eb11/contract';
import startContract from '../../snapshots/13b1711603b4d2a90875109905f2cb3a695e82c20daf20c495a2cc590ad0eb11/contract.json' with { type: 'json' };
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
