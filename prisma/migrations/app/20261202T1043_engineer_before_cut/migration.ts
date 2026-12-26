#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/9cb4788d738120bd833c37cdcb74e3e81711e245c30daeb355b635aba106fda0/contract';
import endContract from '../../snapshots/9cb4788d738120bd833c37cdcb74e3e81711e245c30daeb355b635aba106fda0/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/5da636f950d6ce6b5d4f12d6cf48c5dc5e4c18539315f13b94214b26b70b123d/contract';
import startContract from '../../snapshots/5da636f950d6ce6b5d4f12d6cf48c5dc5e4c18539315f13b94214b26b70b123d/contract.json' with { type: 'json' };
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
