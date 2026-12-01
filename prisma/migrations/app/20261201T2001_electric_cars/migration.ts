#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/cf38a558b74a68762cbdf296ea07be7e3e784cb05e3060d7fb85b0c10cbe2a0a/contract';
import startContract from '../../snapshots/cf38a558b74a68762cbdf296ea07be7e3e784cb05e3060d7fb85b0c10cbe2a0a/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/ee11a49819a96b8cbb2becc451830df229178665da2271a1526e49fb4edf4de2/contract';
import endContract from '../../snapshots/ee11a49819a96b8cbb2becc451830df229178665da2271a1526e49fb4edf4de2/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'cars',
        column: {
          name: 'electricity_price',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
