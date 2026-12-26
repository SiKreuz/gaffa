#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/9ac85b2ea799f64d232928d2170232a98e515d2a55740a65f74b62b2b6179749/contract';
import endContract from '../../snapshots/9ac85b2ea799f64d232928d2170232a98e515d2a55740a65f74b62b2b6179749/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/3610012667df7efbcf5aa441e19d511ebed7f0b119d0fcbe28525005170647c3/contract';
import startContract from '../../snapshots/3610012667df7efbcf5aa441e19d511ebed7f0b119d0fcbe28525005170647c3/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'route_error',
          typeSql: 'TEXT',
          codecRef: { codecId: 'sqlite/text@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
