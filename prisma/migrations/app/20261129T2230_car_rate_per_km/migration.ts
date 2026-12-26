#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/6ef0a41df3dc39b5e1b99f5c9711485a609c2b17f53a7963a0ac052a0ddca43e/contract';
import endContract from '../../snapshots/6ef0a41df3dc39b5e1b99f5c9711485a609c2b17f53a7963a0ac052a0ddca43e/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f84187e07c4e89f9755b42b4e9cce3966a10dcff6f3cc219e55866f30f2f64ad/contract';
import startContract from '../../snapshots/f84187e07c4e89f9755b42b4e9cce3966a10dcff6f3cc219e55866f30f2f64ad/contract.json' with { type: 'json' };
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
