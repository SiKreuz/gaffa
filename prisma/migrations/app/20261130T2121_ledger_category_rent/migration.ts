#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/345abb5febc0f2dd24cc579d84420eeaa9218959aef66cfeb2716ddaa3faa2dc/contract';
import endContract from '../../snapshots/345abb5febc0f2dd24cc579d84420eeaa9218959aef66cfeb2716ddaa3faa2dc/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/c12556a13f2923365b6ca39e09aedf5a1efec5ba24b3b39b9488ff1e72060e2e/contract';
import startContract from '../../snapshots/c12556a13f2923365b6ca39e09aedf5a1efec5ba24b3b39b9488ff1e72060e2e/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
