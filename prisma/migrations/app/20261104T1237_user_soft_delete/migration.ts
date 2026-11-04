#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/3d12323074fc63f17bc25a35b624d8094644f9d6cd8d1a77f98ebf4bc2b0251d/contract';
import endContract from '../../snapshots/3d12323074fc63f17bc25a35b624d8094644f9d6cd8d1a77f98ebf4bc2b0251d/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f6d245d7342851f2c1f3cb475cc601316866ef5e3352e27522ace9bb10ef6d52/contract';
import startContract from '../../snapshots/f6d245d7342851f2c1f3cb475cc601316866ef5e3352e27522ace9bb10ef6d52/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'users',
        column: {
          name: 'deleted_at',
          typeSql: 'TEXT',
          codecRef: { codecId: 'sqlite/datetime@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
