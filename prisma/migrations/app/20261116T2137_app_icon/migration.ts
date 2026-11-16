#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/916659cb05ebc1f92c811ce8f56162450fb7e2462e7c74068a17ab7fce821ba7/contract';
import endContract from '../../snapshots/916659cb05ebc1f92c811ce8f56162450fb7e2462e7c74068a17ab7fce821ba7/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d1e2766fb5e0df5a0d7724f1b73339759ea534dd344bf5e8efba174b1986f5f1/contract';
import startContract from '../../snapshots/d1e2766fb5e0df5a0d7724f1b73339759ea534dd344bf5e8efba174b1986f5f1/contract.json' with { type: 'json' };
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
