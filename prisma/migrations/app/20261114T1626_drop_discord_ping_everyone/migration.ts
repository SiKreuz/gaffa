#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/3b268cdfe407cba8a14d05df9a59d81f975afd889d368ac2cac76caf30c79c87/contract';
import endContract from '../../snapshots/3b268cdfe407cba8a14d05df9a59d81f975afd889d368ac2cac76caf30c79c87/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/ce50f6729bfef2fa5000bdf05a8430bea90591cabbfff08d15ffe8abc36162a9/contract';
import startContract from '../../snapshots/ce50f6729bfef2fa5000bdf05a8430bea90591cabbfff08d15ffe8abc36162a9/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropColumn({ table: 'settings', column: 'discord_ping_everyone' })];
  }
}

MigrationCLI.run(import.meta.url, M);
