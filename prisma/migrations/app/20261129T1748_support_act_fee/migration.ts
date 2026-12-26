#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/29d4178a2c66cf04a2c9c5b331f4423e16da971c7108a3a7711c911bf7728b82/contract';
import endContract from '../../snapshots/29d4178a2c66cf04a2c9c5b331f4423e16da971c7108a3a7711c911bf7728b82/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/8c8cb3133f45d8652c152de67ed4a9ebe140f37fc785717bf341986341de1ab8/contract';
import startContract from '../../snapshots/8c8cb3133f45d8652c152de67ed4a9ebe140f37fc785717bf341986341de1ab8/contract.json' with { type: 'json' };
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
