#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/77003478ee9531854f0cec8d7a2f54c7ebb3c683bed6913fc5dbb0c053a44a47/contract';
import startContract from '../../snapshots/77003478ee9531854f0cec8d7a2f54c7ebb3c683bed6913fc5dbb0c053a44a47/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/79c8fbdc68eb5cb18b720d42858dddedf3a964ee56e2dd9f72e0a58d1a3e6b21/contract';
import endContract from '../../snapshots/79c8fbdc68eb5cb18b720d42858dddedf3a964ee56e2dd9f72e0a58d1a3e6b21/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'answer_reminder_sent_at',
          typeSql: 'TEXT',
          codecRef: { codecId: 'sqlite/datetime@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
