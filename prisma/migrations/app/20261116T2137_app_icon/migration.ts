#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/0a15477090f49e303103f445498eb46220c5e621ba53f0d20419b87f13892d28/contract';
import endContract from '../../snapshots/0a15477090f49e303103f445498eb46220c5e621ba53f0d20419b87f13892d28/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/9209742912715f6661ee6c974032477c7390613d3885490f9b5e53c3ab6c357c/contract';
import startContract from '../../snapshots/9209742912715f6661ee6c974032477c7390613d3885490f9b5e53c3ab6c357c/contract.json' with { type: 'json' };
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
