#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/cc88b1f48a30aaa5581119734b683f576b76c1c28ffac49404dd0b3996c1b107/contract';
import endContract from '../../snapshots/cc88b1f48a30aaa5581119734b683f576b76c1c28ffac49404dd0b3996c1b107/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/780fa3c459381ca1dc3fdb81a6109ce8cb02116bb682260456fade109094c8a3/contract';
import startContract from '../../snapshots/780fa3c459381ca1dc3fdb81a6109ce8cb02116bb682260456fade109094c8a3/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'rehearsals',
        column: {
          name: 'end_date',
          typeSql: 'TEXT',
          codecRef: { codecId: 'sqlite/text@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
