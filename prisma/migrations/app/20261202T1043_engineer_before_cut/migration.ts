#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/c05a8908724a8805844b06e80c921e3235496f21ae489ab8b798f698dd00537e/contract';
import endContract from '../../snapshots/c05a8908724a8805844b06e80c921e3235496f21ae489ab8b798f698dd00537e/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/5b5137bd41bc6589127c6c0fb75f9751b420773c3719c61baa4a83446b274f9e/contract';
import startContract from '../../snapshots/5b5137bd41bc6589127c6c0fb75f9751b420773c3719c61baa4a83446b274f9e/contract.json' with { type: 'json' };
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
