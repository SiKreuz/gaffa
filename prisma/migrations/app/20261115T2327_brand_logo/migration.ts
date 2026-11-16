#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/470c579e43b478a97b53b3f3d40cca3fc2100bdfefd9abd9a801d020310869e3/contract';
import startContract from '../../snapshots/470c579e43b478a97b53b3f3d40cca3fc2100bdfefd9abd9a801d020310869e3/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/800a0c736db1a66f81880f4c64933d9e8a966156a0fd78fe94f3f90b381b2fd2/contract';
import endContract from '../../snapshots/800a0c736db1a66f81880f4c64933d9e8a966156a0fd78fe94f3f90b381b2fd2/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'settings',
        column: {
          name: 'logo_file',
          typeSql: 'TEXT',
          codecRef: { codecId: 'sqlite/text@1' },
          nullable: true,
        },
      }),
      this.addColumn({
        table: 'settings',
        column: {
          name: 'logo_version',
          typeSql: 'INTEGER',
          default: { kind: 'literal', value: '0' },
          codecRef: { codecId: 'sqlite/integer@1' },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
