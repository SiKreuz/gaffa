#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/8aaf2b3fb8dfb750be453c4cccfd85393dd6285c040018b31f99506a9c2a8c85/contract';
import endContract from '../../snapshots/8aaf2b3fb8dfb750be453c4cccfd85393dd6285c040018b31f99506a9c2a8c85/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/cd402cd36f0fd9dc8348efb0842794ad7edb82b95ea11d91410a4e6b50e82314/contract';
import startContract from '../../snapshots/cd402cd36f0fd9dc8348efb0842794ad7edb82b95ea11d91410a4e6b50e82314/contract.json' with { type: 'json' };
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
