#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/0582c0708994f65733ecc29f55d4bf5112b9d32afcb4af7f8a0811408ef29bb7/contract';
import endContract from '../../snapshots/0582c0708994f65733ecc29f55d4bf5112b9d32afcb4af7f8a0811408ef29bb7/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/93f5f23fb69e982bcb2663fd46ac6bf4bc493a9eb659400cbaba98e3e6859709/contract';
import startContract from '../../snapshots/93f5f23fb69e982bcb2663fd46ac6bf4bc493a9eb659400cbaba98e3e6859709/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'support_acts',
        column: {
          name: 'fee',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
