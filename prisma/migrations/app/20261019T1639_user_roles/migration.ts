#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/9cde20bc66ced35ad6214dd5257cbb3db90018620e178720568dcb77ac4ad473/contract';
import endContract from '../../snapshots/9cde20bc66ced35ad6214dd5257cbb3db90018620e178720568dcb77ac4ad473/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/bb158383d7e51bf71a03a162696ed371d7f2a949c96f44d8e33642a856c1d8d3/contract';
import startContract from '../../snapshots/bb158383d7e51bf71a03a162696ed371d7f2a949c96f44d8e33642a856c1d8d3/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'users',
        column: { name: 'active', typeSql: 'INTEGER', defaultSql: 'DEFAULT 1', nullable: false },
      }),
      this.addColumn({
        table: 'users',
        column: {
          name: 'role',
          typeSql: 'TEXT',
          defaultSql: "DEFAULT 'viewer'",
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
