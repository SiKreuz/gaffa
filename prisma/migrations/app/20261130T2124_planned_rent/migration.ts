#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/345abb5febc0f2dd24cc579d84420eeaa9218959aef66cfeb2716ddaa3faa2dc/contract';
import startContract from '../../snapshots/345abb5febc0f2dd24cc579d84420eeaa9218959aef66cfeb2716ddaa3faa2dc/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/4000f730a953810b13103689ff30f07b9d180382af5512cfe22f699a3142d565/contract';
import endContract from '../../snapshots/4000f730a953810b13103689ff30f07b9d180382af5512cfe22f699a3142d565/contract.json' with { type: 'json' };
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
