#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/f71213e1345098c8b0cec4b092eb186ac088d49ade175bbcf84420360f6f21f5/contract';
import startContract from '../../snapshots/f71213e1345098c8b0cec4b092eb186ac088d49ade175bbcf84420360f6f21f5/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/7245acaae46183a5063f9d5b22e818e63bcd733b913c1862c16e36639b40f857/contract';
import endContract from '../../snapshots/7245acaae46183a5063f9d5b22e818e63bcd733b913c1862c16e36639b40f857/contract.json' with { type: 'json' };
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
