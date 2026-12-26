#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/47c4a63929305463c15ff958a324f5f4991190491191c7b4e658027753af2f4c/contract';
import startContract from '../../snapshots/47c4a63929305463c15ff958a324f5f4991190491191c7b4e658027753af2f4c/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/8ff1c03f42e3918ebe90ea477065e76d8d9661fbb60c138239ead97af7fbe9ba/contract';
import endContract from '../../snapshots/8ff1c03f42e3918ebe90ea477065e76d8d9661fbb60c138239ead97af7fbe9ba/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'engineer_share',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
