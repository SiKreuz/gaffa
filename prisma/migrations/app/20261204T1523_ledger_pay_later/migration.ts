#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/57e31ab2075c6b6efaaafa1c834d4231f2f55ae361851238c1e0314462d401f7/contract';
import startContract from '../../snapshots/57e31ab2075c6b6efaaafa1c834d4231f2f55ae361851238c1e0314462d401f7/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/7dfb5d561b06a583fb619661bb87969c0d7d10987f36279c786ed9a6886dd643/contract';
import endContract from '../../snapshots/7dfb5d561b06a583fb619661bb87969c0d7d10987f36279c786ed9a6886dd643/contract.json' with { type: 'json' };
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
