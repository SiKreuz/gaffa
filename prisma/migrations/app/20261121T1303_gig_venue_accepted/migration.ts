#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/032aedf5feb8f1644cc5a34a31bbfb3e3ec9a68f428e62531b701d84b0a09324/contract';
import startContract from '../../snapshots/032aedf5feb8f1644cc5a34a31bbfb3e3ec9a68f428e62531b701d84b0a09324/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/c7b28ef16dda43573546e5ede1029ef43663641d97dd560d370c9dd7ae40d0cf/contract';
import endContract from '../../snapshots/c7b28ef16dda43573546e5ede1029ef43663641d97dd560d370c9dd7ae40d0cf/contract.json' with { type: 'json' };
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
