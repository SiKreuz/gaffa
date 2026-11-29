#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/4cefde510b8f49ea703f987d026103ed8329173d8057867f4850c5b51f574e59/contract';
import endContract from '../../snapshots/4cefde510b8f49ea703f987d026103ed8329173d8057867f4850c5b51f574e59/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/cc1bb547b5deaf8614665a98f931ca778ae1b47ce5c3267f74251e6a8e2c8022/contract';
import startContract from '../../snapshots/cc1bb547b5deaf8614665a98f931ca778ae1b47ce5c3267f74251e6a8e2c8022/contract.json' with { type: 'json' };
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
