#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/e3f203112f0346f7e1ed95b425d9dd2f51eefd835987421a0c29060732b99f58/contract';
import endContract from '../../snapshots/e3f203112f0346f7e1ed95b425d9dd2f51eefd835987421a0c29060732b99f58/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/06f8a164fbe30e3a4b2e2e8797b5a425c7137312126aee13d330a7cee6be160c/contract';
import startContract from '../../snapshots/06f8a164fbe30e3a4b2e2e8797b5a425c7137312126aee13d330a7cee6be160c/contract.json' with { type: 'json' };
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
