#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/5ef3364c6b8303a260e65875c5c777a56711c94751b2f6cbcc33d21eec1e283d/contract';
import endContract from '../../snapshots/5ef3364c6b8303a260e65875c5c777a56711c94751b2f6cbcc33d21eec1e283d/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/eb4a5535e3dc2700c381791001b469f37666a52ccff90fd5ab73b755feda7abd/contract';
import startContract from '../../snapshots/eb4a5535e3dc2700c381791001b469f37666a52ccff90fd5ab73b755feda7abd/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'settings',
        column: {
          name: 'band_name',
          typeSql: 'TEXT',
          default: { kind: 'literal', value: 'twiceasmad' },
          codecRef: { codecId: 'sqlite/text@1' },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
