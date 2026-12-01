#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/3b3ef182080a83d27502312b475b97e00dbc8e2263c4a27b7fab30cf44bf0964/contract';
import startContract from '../../snapshots/3b3ef182080a83d27502312b475b97e00dbc8e2263c4a27b7fab30cf44bf0964/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/cf38a558b74a68762cbdf296ea07be7e3e784cb05e3060d7fb85b0c10cbe2a0a/contract';
import endContract from '../../snapshots/cf38a558b74a68762cbdf296ea07be7e3e784cb05e3060d7fb85b0c10cbe2a0a/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'engineer_share',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
