#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/0b01fa22ec4dfcd7a00aa22fe61af256ab015db6cbe82f2a660fe0681234767f/contract';
import endContract from '../../snapshots/0b01fa22ec4dfcd7a00aa22fe61af256ab015db6cbe82f2a660fe0681234767f/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/26710e31b9c3763ec714f12f9a76ea0b3c63174921cf6ea01dcb3db8eb1756ac/contract';
import startContract from '../../snapshots/26710e31b9c3763ec714f12f9a76ea0b3c63174921cf6ea01dcb3db8eb1756ac/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'cars',
        column: {
          name: 'rate_per_km',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
