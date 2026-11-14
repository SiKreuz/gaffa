#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/2a5c72da897bb557040efb23686e290ce8d1cbe6d1f4f8eb84263a4a841dee66/contract';
import startContract from '../../snapshots/2a5c72da897bb557040efb23686e290ce8d1cbe6d1f4f8eb84263a4a841dee66/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/77003478ee9531854f0cec8d7a2f54c7ebb3c683bed6913fc5dbb0c053a44a47/contract';
import endContract from '../../snapshots/77003478ee9531854f0cec8d7a2f54c7ebb3c683bed6913fc5dbb0c053a44a47/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, dataTransform } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'request_announced_at',
          typeSql: 'TEXT',
          codecRef: { codecId: 'sqlite/datetime@1' },
          nullable: true,
        },
      }),
      dataTransform({
        id: 'request-announced-existing-gigs',
        label: 'Treat existing gigs as already announced',
        table: 'gigs',
        description: 'Gigs created before request pings existed never show the request as unsent',
        run: () => `UPDATE "gigs" SET "request_announced_at" = "created_at"`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
