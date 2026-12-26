#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/770f495500116d52121523bba6d8a1c4090c99f56a0c5ffb7b62e942e57151ce/contract';
import startContract from '../../snapshots/770f495500116d52121523bba6d8a1c4090c99f56a0c5ffb7b62e942e57151ce/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/5b5137bd41bc6589127c6c0fb75f9751b420773c3719c61baa4a83446b274f9e/contract';
import endContract from '../../snapshots/5b5137bd41bc6589127c6c0fb75f9751b420773c3719c61baa4a83446b274f9e/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'cars',
        column: {
          name: 'electricity_price',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
