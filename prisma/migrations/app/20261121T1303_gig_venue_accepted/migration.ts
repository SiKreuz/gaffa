#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/86870cba6f0b2b7ebc929ffc9221cb084710883f293f07d1098088f486b968a3/contract';
import startContract from '../../snapshots/86870cba6f0b2b7ebc929ffc9221cb084710883f293f07d1098088f486b968a3/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/c1015976e4ae6940e824ff62bccec5001eb88ec95d002931654c6b8ce4ed0889/contract';
import endContract from '../../snapshots/c1015976e4ae6940e824ff62bccec5001eb88ec95d002931654c6b8ce4ed0889/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'venue_accepted_at',
          typeSql: 'TEXT',
          codecRef: { codecId: 'sqlite/datetime@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
