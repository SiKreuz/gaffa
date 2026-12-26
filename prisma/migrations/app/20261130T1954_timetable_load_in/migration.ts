#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/b6e8009b2826449af31f4fb0bfbaf77f5999915f95f939cc838b4bb475304a8f/contract';
import startContract from '../../snapshots/b6e8009b2826449af31f4fb0bfbaf77f5999915f95f939cc838b4bb475304a8f/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/c12556a13f2923365b6ca39e09aedf5a1efec5ba24b3b39b9488ff1e72060e2e/contract';
import endContract from '../../snapshots/c12556a13f2923365b6ca39e09aedf5a1efec5ba24b3b39b9488ff1e72060e2e/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
