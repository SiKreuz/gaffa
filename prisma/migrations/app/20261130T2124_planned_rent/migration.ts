#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/13dc6e4ee25d690e7b4327c1988703af6c72f3c1c051579b03e27960b4e6aeae/contract';
import startContract from '../../snapshots/13dc6e4ee25d690e7b4327c1988703af6c72f3c1c051579b03e27960b4e6aeae/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/3b3ef182080a83d27502312b475b97e00dbc8e2263c4a27b7fab30cf44bf0964/contract';
import endContract from '../../snapshots/3b3ef182080a83d27502312b475b97e00dbc8e2263c4a27b7fab30cf44bf0964/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, dataTransform } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'planned_rent',
          typeSql: 'REAL',
          codecRef: { codecId: 'sqlite/real@1' },
          nullable: true,
        },
      }),
      dataTransform({
        id: 'planned-rent-of-frozen-rentals',
        label: 'Freeze the rent of rented venues already frozen',
        table: 'gigs',
        description: 'A frozen gig with a venue rental deal takes its current rent as the planned rent',
        run: () => `UPDATE "gigs" SET "planned_rent" = "rent"
          WHERE "planned_at" IS NOT NULL AND "deal_type" = 'venueRental'`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
