#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/3c938fa786ee4fa6fcd45e2d04e2c4bc15e290b17f5f8159f6880e1022109947/contract';
import startContract from '../../snapshots/3c938fa786ee4fa6fcd45e2d04e2c4bc15e290b17f5f8159f6880e1022109947/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/79ca3b48ca5e481a12c333c27a7eb83713db1b8aee80ad190e12b30af7b0f5d6/contract';
import endContract from '../../snapshots/79ca3b48ca5e481a12c333c27a7eb83713db1b8aee80ad190e12b30af7b0f5d6/contract.json' with { type: 'json' };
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
