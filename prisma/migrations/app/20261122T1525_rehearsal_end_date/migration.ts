#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/69b88dfdb44a197f1528e5b8afccc33f30089c5f944469c4e0fba6f846639c71/contract';
import endContract from '../../snapshots/69b88dfdb44a197f1528e5b8afccc33f30089c5f944469c4e0fba6f846639c71/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/6addaccc4b466ebdb58f41ec2b2f34c21139756d2a108d51471b8a2ae04e3f50/contract';
import startContract from '../../snapshots/6addaccc4b466ebdb58f41ec2b2f34c21139756d2a108d51471b8a2ae04e3f50/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'rehearsals',
        column: {
          name: 'end_date',
          typeSql: 'TEXT',
          codecRef: { codecId: 'sqlite/text@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
