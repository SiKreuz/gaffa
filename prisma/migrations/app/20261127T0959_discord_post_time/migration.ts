#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/0e694bc4f77097e92d2ea74bdcfef7c5248dbda3456bc09a069f7e310a35acce/contract';
import endContract from '../../snapshots/0e694bc4f77097e92d2ea74bdcfef7c5248dbda3456bc09a069f7e310a35acce/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/a100580c442ce264e9ff4aa96fb7abf2237561ab8935bed22f096fee97b0bf9c/contract';
import startContract from '../../snapshots/a100580c442ce264e9ff4aa96fb7abf2237561ab8935bed22f096fee97b0bf9c/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'settings',
        column: {
          name: 'discord_post_time',
          typeSql: 'TEXT',
          default: { kind: 'literal', value: '10:00' },
          codecRef: { codecId: 'sqlite/text@1' },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
