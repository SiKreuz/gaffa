#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/e7479ebc487f900801ca26315bcc8ff568ff2be5908322382b76d1bfcd45a088/contract';
import startContract from '../../snapshots/e7479ebc487f900801ca26315bcc8ff568ff2be5908322382b76d1bfcd45a088/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/47c4a63929305463c15ff958a324f5f4991190491191c7b4e658027753af2f4c/contract';
import endContract from '../../snapshots/47c4a63929305463c15ff958a324f5f4991190491191c7b4e658027753af2f4c/contract.json' with { type: 'json' };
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
