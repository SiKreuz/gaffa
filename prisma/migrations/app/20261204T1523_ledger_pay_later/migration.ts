#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/7398e0e00f2c2c0bfbeeb9e94e13fa68dc8c402870c641f412221fd3a494efeb/contract';
import startContract from '../../snapshots/7398e0e00f2c2c0bfbeeb9e94e13fa68dc8c402870c641f412221fd3a494efeb/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/0cb54f8be6c121291c455fed72fd036df39eb309ba5b34f66eb7382cde152843/contract';
import endContract from '../../snapshots/0cb54f8be6c121291c455fed72fd036df39eb309ba5b34f66eb7382cde152843/contract.json' with { type: 'json' };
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
