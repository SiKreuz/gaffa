#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/4cefde510b8f49ea703f987d026103ed8329173d8057867f4850c5b51f574e59/contract';
import startContract from '../../snapshots/4cefde510b8f49ea703f987d026103ed8329173d8057867f4850c5b51f574e59/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/8666779aa40951269daafc461811ad798e945bcaecfa9299e39d2c2ab0da4b78/contract';
import endContract from '../../snapshots/8666779aa40951269daafc461811ad798e945bcaecfa9299e39d2c2ab0da4b78/contract.json' with { type: 'json' };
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
