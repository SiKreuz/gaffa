#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/20f39a6dd1ac46d5ff5c97828aea612ab3182fdffd8f98cc4a87a945134c73de/contract';
import endContract from '../../snapshots/20f39a6dd1ac46d5ff5c97828aea612ab3182fdffd8f98cc4a87a945134c73de/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/eb9c88d404d3921c62022e622a328e13ec0e8a445d81181393c6a7b35478119d/contract';
import startContract from '../../snapshots/eb9c88d404d3921c62022e622a328e13ec0e8a445d81181393c6a7b35478119d/contract.json' with { type: 'json' };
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
