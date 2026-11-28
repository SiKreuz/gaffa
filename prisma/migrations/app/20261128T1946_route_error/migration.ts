#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/294480d99171fd1ba053e3743cc8d17f1bc8fe79e8d74ae29e1e7a52a3e740e2/contract';
import endContract from '../../snapshots/294480d99171fd1ba053e3743cc8d17f1bc8fe79e8d74ae29e1e7a52a3e740e2/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/81a0d7e1bfad2e13f5f5033f8964095213e7cb56a8603afdf291fd2d44b4dec8/contract';
import startContract from '../../snapshots/81a0d7e1bfad2e13f5f5033f8964095213e7cb56a8603afdf291fd2d44b4dec8/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'route_error',
          typeSql: 'TEXT',
          codecRef: { codecId: 'sqlite/text@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
