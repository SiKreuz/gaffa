#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/e12a3e5c488d6f2f75754a966823011b178a7e581ad99ce39b2f4571d09eaa42/contract';
import startContract from '../../snapshots/e12a3e5c488d6f2f75754a966823011b178a7e581ad99ce39b2f4571d09eaa42/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/a464c07d0ca1b0ffe99574b72fbb3c92e9da371c1aa2c25c61303896419db863/contract';
import endContract from '../../snapshots/a464c07d0ca1b0ffe99574b72fbb3c92e9da371c1aa2c25c61303896419db863/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
