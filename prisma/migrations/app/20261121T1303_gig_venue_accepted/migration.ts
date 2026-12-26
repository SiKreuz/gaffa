#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/93bc1cf3906fdfac9406a4558386dd5cc1174c016ccefae14cada1da4c49b4ac/contract';
import startContract from '../../snapshots/93bc1cf3906fdfac9406a4558386dd5cc1174c016ccefae14cada1da4c49b4ac/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/907b2c823a895aae48a0e2730b815535983d94fb2bcf3f3b2be83db68141fbe6/contract';
import endContract from '../../snapshots/907b2c823a895aae48a0e2730b815535983d94fb2bcf3f3b2be83db68141fbe6/contract.json' with { type: 'json' };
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
