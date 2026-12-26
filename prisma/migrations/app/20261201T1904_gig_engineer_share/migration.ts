#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/4000f730a953810b13103689ff30f07b9d180382af5512cfe22f699a3142d565/contract';
import startContract from '../../snapshots/4000f730a953810b13103689ff30f07b9d180382af5512cfe22f699a3142d565/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/770f495500116d52121523bba6d8a1c4090c99f56a0c5ffb7b62e942e57151ce/contract';
import endContract from '../../snapshots/770f495500116d52121523bba6d8a1c4090c99f56a0c5ffb7b62e942e57151ce/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'engineer_share',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
