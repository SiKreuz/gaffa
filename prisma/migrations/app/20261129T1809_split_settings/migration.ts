#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/48ff824abec539c7637471dcb14e19d84b43437c8fd4e8abb6bd57ef027131a2/contract';
import endContract from '../../snapshots/48ff824abec539c7637471dcb14e19d84b43437c8fd4e8abb6bd57ef027131a2/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/ca3081d3c4178ac844eabe8194dc7d94f883b6f8588ec43944597b6b726316a7/contract';
import startContract from '../../snapshots/ca3081d3c4178ac844eabe8194dc7d94f883b6f8588ec43944597b6b726316a7/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'settings',
        column: {
          name: 'band_cut_percent',
          typeSql: 'REAL',
          default: { kind: 'literal', value: 0 },
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: false,
        },
      }),
      this.addColumn({
        table: 'settings',
        column: {
          name: 'engineer_minimum',
          typeSql: 'REAL',
          default: { kind: 'literal', value: 0 },
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
