#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/27d95fcd5e87fc4addab20beb64120887de5a6db185091f582c4fecd88e36ddb/contract';
import startContract from '../../snapshots/27d95fcd5e87fc4addab20beb64120887de5a6db185091f582c4fecd88e36ddb/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/0e5f89c2d6c6fa6ead09e786a178e01fe7565f85832aaa76f495ee60aee688f4/contract';
import endContract from '../../snapshots/0e5f89c2d6c6fa6ead09e786a178e01fe7565f85832aaa76f495ee60aee688f4/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'open_until',
          typeSql: 'TEXT',
          codecRef: { codecId: 'sqlite/text@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
