#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/29d4178a2c66cf04a2c9c5b331f4423e16da971c7108a3a7711c911bf7728b82/contract';
import startContract from '../../snapshots/29d4178a2c66cf04a2c9c5b331f4423e16da971c7108a3a7711c911bf7728b82/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/a96205ca0e70840f0b77c9cc1d1efe03ab682ba70eb5aa537989e84ab76a3852/contract';
import endContract from '../../snapshots/a96205ca0e70840f0b77c9cc1d1efe03ab682ba70eb5aa537989e84ab76a3852/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'planned_support',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
