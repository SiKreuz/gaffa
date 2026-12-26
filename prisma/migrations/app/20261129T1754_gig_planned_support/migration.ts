#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/0582c0708994f65733ecc29f55d4bf5112b9d32afcb4af7f8a0811408ef29bb7/contract';
import startContract from '../../snapshots/0582c0708994f65733ecc29f55d4bf5112b9d32afcb4af7f8a0811408ef29bb7/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/bab765cd97db2a5bec33a0344d130a877254142622b1b580ec110012c66b1bf2/contract';
import endContract from '../../snapshots/bab765cd97db2a5bec33a0344d130a877254142622b1b580ec110012c66b1bf2/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'planned_support',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
