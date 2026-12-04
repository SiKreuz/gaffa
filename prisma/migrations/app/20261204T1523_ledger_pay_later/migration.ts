#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/24e3de9f0d432b184cc632bd667acb1808ae05a5e26c210fc04be52947d6c788/contract';
import startContract from '../../snapshots/24e3de9f0d432b184cc632bd667acb1808ae05a5e26c210fc04be52947d6c788/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/7257c23aa958d04fdb0a4a381db99409844d42e2df88839078390a70194dbab2/contract';
import endContract from '../../snapshots/7257c23aa958d04fdb0a4a381db99409844d42e2df88839078390a70194dbab2/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'ledger_entries',
        column: {
          name: 'pay_later',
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
