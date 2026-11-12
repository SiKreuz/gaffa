#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/2d3915aa74ea089d6817dfc0043467fca6106062d122ebae0585d3449b73c960/contract';
import endContract from '../../snapshots/2d3915aa74ea089d6817dfc0043467fca6106062d122ebae0585d3449b73c960/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/4d481b7c4d73e133b6ca3422b0e64fec2b5b8e1f8911cbb64256d05e00e0fa8d/contract';
import startContract from '../../snapshots/4d481b7c4d73e133b6ca3422b0e64fec2b5b8e1f8911cbb64256d05e00e0fa8d/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'settings',
        column: {
          name: 'discord_reminder_days',
          typeSql: 'INTEGER',
          default: { kind: 'literal', value: '7' },
          codecRef: { codecId: 'sqlite/integer@1' },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
