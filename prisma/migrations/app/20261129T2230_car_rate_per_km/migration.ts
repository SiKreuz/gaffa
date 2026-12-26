#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/4048db97be9b89bc5d8efdfbaba33ab29a97103ccac6b9a6fb3fcbc76f3fe804/contract';
import endContract from '../../snapshots/4048db97be9b89bc5d8efdfbaba33ab29a97103ccac6b9a6fb3fcbc76f3fe804/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/076c5f7ea3fcf844acdc6b141eb0ac9302d5f3a0c0b522922093680a87e8a522/contract';
import startContract from '../../snapshots/076c5f7ea3fcf844acdc6b141eb0ac9302d5f3a0c0b522922093680a87e8a522/contract.json' with { type: 'json' };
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
