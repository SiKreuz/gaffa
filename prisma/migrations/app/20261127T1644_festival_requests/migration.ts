#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/b233643ab34ac5f80c2a4f93119f8905e4d824e830c2d8f500bfdaa4d8f9a646/contract';
import startContract from '../../snapshots/b233643ab34ac5f80c2a4f93119f8905e4d824e830c2d8f500bfdaa4d8f9a646/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/ad72c89a573e5253600d16140297bcd2d328a61cb42d3661cf27391581504552/contract';
import endContract from '../../snapshots/ad72c89a573e5253600d16140297bcd2d328a61cb42d3661cf27391581504552/contract.json' with { type: 'json' };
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
