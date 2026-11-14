#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/2a5c72da897bb557040efb23686e290ce8d1cbe6d1f4f8eb84263a4a841dee66/contract';
import endContract from '../../snapshots/2a5c72da897bb557040efb23686e290ce8d1cbe6d1f4f8eb84263a4a841dee66/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/e83a69a87c5933248c19c6c2a606c97c4cea0db56afc249dc72f111b3769e1f5/contract';
import startContract from '../../snapshots/e83a69a87c5933248c19c6c2a606c97c4cea0db56afc249dc72f111b3769e1f5/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'answer_by',
          typeSql: 'TEXT',
          codecRef: { codecId: 'sqlite/text@1' },
          nullable: true,
        },
      }),
      this.addColumn({
        table: 'settings',
        column: {
          name: 'answer_days',
          typeSql: 'INTEGER',
          codecRef: { codecId: 'sqlite/integer@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
