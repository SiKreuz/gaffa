#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/4057ac2659384e1741da4bc956f3eb182131254147024be2f5036602608453a8/contract';
import startContract from '../../snapshots/4057ac2659384e1741da4bc956f3eb182131254147024be2f5036602608453a8/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/fcbdf3f385530e31e7db42bfd4a54879002b12c0dc8c5a7faa359ad3a1f6d2d6/contract';
import endContract from '../../snapshots/fcbdf3f385530e31e7db42bfd4a54879002b12c0dc8c5a7faa359ad3a1f6d2d6/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, dataTransform } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'venues',
        column: {
          name: 'postal_code',
          typeSql: 'TEXT',
          default: { kind: 'literal', value: '' },
          codecRef: { codecId: 'sqlite/text@1' },
          nullable: false,
        },
      }),
      dataTransform({
        id: 'venue-postal-code',
        label: 'Move a leading postal code out of the venue city',
        table: 'venues',
        description: '"20095 Hamburg" becomes postal code "20095" and city "Hamburg"',
        run: () =>
          `UPDATE "venues" SET "postal_code" = substr("city", 1, instr("city", ' ') - 1), "city" = trim(substr("city", instr("city", ' ') + 1)) WHERE "city" GLOB '[0-9][0-9][0-9][0-9] *' OR "city" GLOB '[0-9][0-9][0-9][0-9][0-9] *'`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
