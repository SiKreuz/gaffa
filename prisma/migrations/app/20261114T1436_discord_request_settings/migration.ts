#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/2eabc6991db66a0772ba2a4323fbdafc92997fe14eed7be1ddbea6c44e94d6c7/contract';
import startContract from '../../snapshots/2eabc6991db66a0772ba2a4323fbdafc92997fe14eed7be1ddbea6c44e94d6c7/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/e83a69a87c5933248c19c6c2a606c97c4cea0db56afc249dc72f111b3769e1f5/contract';
import endContract from '../../snapshots/e83a69a87c5933248c19c6c2a606c97c4cea0db56afc249dc72f111b3769e1f5/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'settings',
        column: {
          name: 'discord_answer_reminder',
          typeSql: 'INTEGER',
          default: { kind: 'literal', value: '1' },
          codecRef: { codecId: 'sqlite/integer@1' },
          nullable: false,
        },
      }),
      this.addColumn({
        table: 'settings',
        column: {
          name: 'discord_answer_reminder_days',
          typeSql: 'INTEGER',
          default: { kind: 'literal', value: '2' },
          codecRef: { codecId: 'sqlite/integer@1' },
          nullable: false,
        },
      }),
      this.addColumn({
        table: 'settings',
        column: {
          name: 'discord_ping_everyone',
          typeSql: 'INTEGER',
          default: { kind: 'literal', value: '0' },
          codecRef: { codecId: 'sqlite/integer@1' },
          nullable: false,
        },
      }),
      this.addColumn({
        table: 'settings',
        column: {
          name: 'discord_request_ping',
          typeSql: 'INTEGER',
          default: { kind: 'literal', value: '1' },
          codecRef: { codecId: 'sqlite/integer@1' },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
