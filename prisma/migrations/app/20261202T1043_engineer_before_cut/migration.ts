#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/bbb2b597f9c1aa0b934d04c228b71c89325766810454a7f56ebda88c7c856daf/contract';
import endContract from '../../snapshots/bbb2b597f9c1aa0b934d04c228b71c89325766810454a7f56ebda88c7c856daf/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/ee11a49819a96b8cbb2becc451830df229178665da2271a1526e49fb4edf4de2/contract';
import startContract from '../../snapshots/ee11a49819a96b8cbb2becc451830df229178665da2271a1526e49fb4edf4de2/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'settings',
        column: {
          name: 'engineer_before_cut',
          typeSql: 'INTEGER',
          default: { kind: 'literal', value: false },
          codecRef: { codecId: 'sqlite/boolean@1' },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
