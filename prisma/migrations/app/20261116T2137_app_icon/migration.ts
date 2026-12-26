#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/d371bcd22c7f212b88f3b13182ec758775bb35c0fc540cf378c5bb4a7db901bf/contract';
import endContract from '../../snapshots/d371bcd22c7f212b88f3b13182ec758775bb35c0fc540cf378c5bb4a7db901bf/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/87b331c14c0e92ab9c122c20b8603b689421652bdc35e2dc614c9de4aa3c6939/contract';
import startContract from '../../snapshots/87b331c14c0e92ab9c122c20b8603b689421652bdc35e2dc614c9de4aa3c6939/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'settings',
        column: {
          name: 'icon_file',
          typeSql: 'TEXT',
          codecRef: { codecId: 'sqlite/text@1' },
          nullable: true,
        },
      }),
      this.addColumn({
        table: 'settings',
        column: {
          name: 'icon_version',
          typeSql: 'INTEGER',
          default: { kind: 'literal', value: '0' },
          codecRef: { codecId: 'sqlite/integer@1' },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
