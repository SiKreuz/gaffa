#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/9fbb1d3aca02aa9a41fe79d9bcde5d8351ad85ee516d4f209c13455d43e05c69/contract';
import endContract from '../../snapshots/9fbb1d3aca02aa9a41fe79d9bcde5d8351ad85ee516d4f209c13455d43e05c69/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/015be88fe90fdc2b906393c05bb25f50cc5f6e6ead2e46269ca7f58a428b75d9/contract';
import startContract from '../../snapshots/015be88fe90fdc2b906393c05bb25f50cc5f6e6ead2e46269ca7f58a428b75d9/contract.json' with { type: 'json' };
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
