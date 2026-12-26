#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/2fddd0427c2009be4b6da307a1bb2d6b9966bc78a399ff7503d37f9a1a22d76d/contract';
import endContract from '../../snapshots/2fddd0427c2009be4b6da307a1bb2d6b9966bc78a399ff7503d37f9a1a22d76d/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/a4de5c02f87ea3d36187f9288d4f0989296f0af662faca27d13821061b53c1ff/contract';
import startContract from '../../snapshots/a4de5c02f87ea3d36187f9288d4f0989296f0af662faca27d13821061b53c1ff/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'settings',
        column: {
          name: 'discord_post_time',
          typeSql: 'TEXT',
          default: { kind: 'literal', value: '10:00' },
          codecRef: { codecId: 'sqlite/text@1' },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
