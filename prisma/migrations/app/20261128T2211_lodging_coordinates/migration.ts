#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/1530c30548dda95db78a11e3886ea24889d4f9bb43aa6ece631689cacd842ecd/contract';
import endContract from '../../snapshots/1530c30548dda95db78a11e3886ea24889d4f9bb43aa6ece631689cacd842ecd/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/c97b28f7773925836ac969c51743c1b86081ac918c88d9a8639720d4cd2efae2/contract';
import startContract from '../../snapshots/c97b28f7773925836ac969c51743c1b86081ac918c88d9a8639720d4cd2efae2/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'lodgings',
        column: {
          name: 'lat',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
      this.addColumn({
        table: 'lodgings',
        column: {
          name: 'lon',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
