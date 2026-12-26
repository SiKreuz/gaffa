#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/5576d61907733bc2d4be513d24ac80e5a91250ce997b0f122e2ff81f0a21a718/contract';
import endContract from '../../snapshots/5576d61907733bc2d4be513d24ac80e5a91250ce997b0f122e2ff81f0a21a718/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/47af31e3cf9b2095a44e8d3f7f47a966eb5506d307296246f80cb6c48a26de44/contract';
import startContract from '../../snapshots/47af31e3cf9b2095a44e8d3f7f47a966eb5506d307296246f80cb6c48a26de44/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'settings',
        column: {
          name: 'discord_post_time',
          typeSql: 'TEXT',
          default: { kind: 'literal', value: '10:00' },
          codecRef: { codecId: 'sqlite/text@1' },
          nullable: false,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
