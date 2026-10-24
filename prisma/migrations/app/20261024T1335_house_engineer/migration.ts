#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/d66e645b8b6a2cce92cb4e7053d426921fae450476b2b354ef942467c80dbc2e/contract';
import startContract from '../../snapshots/d66e645b8b6a2cce92cb4e7053d426921fae450476b2b354ef942467c80dbc2e/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/4d23687152f68a6c6eb0ea08d67ed5b6f1b11b677f1f28ed0849fa4ab2ad0d2f/contract';
import endContract from '../../snapshots/4d23687152f68a6c6eb0ea08d67ed5b6f1b11b677f1f28ed0849fa4ab2ad0d2f/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'house_engineer',
          typeSql: 'INTEGER',
          defaultSql: 'DEFAULT 0',
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
