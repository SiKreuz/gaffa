#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/8ff1c03f42e3918ebe90ea477065e76d8d9661fbb60c138239ead97af7fbe9ba/contract';
import startContract from '../../snapshots/8ff1c03f42e3918ebe90ea477065e76d8d9661fbb60c138239ead97af7fbe9ba/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/5da636f950d6ce6b5d4f12d6cf48c5dc5e4c18539315f13b94214b26b70b123d/contract';
import endContract from '../../snapshots/5da636f950d6ce6b5d4f12d6cf48c5dc5e4c18539315f13b94214b26b70b123d/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'cars',
        column: {
          name: 'electricity_price',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
