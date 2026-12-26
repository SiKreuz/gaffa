#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/e12a3e5c488d6f2f75754a966823011b178a7e581ad99ce39b2f4571d09eaa42/contract';
import endContract from '../../snapshots/e12a3e5c488d6f2f75754a966823011b178a7e581ad99ce39b2f4571d09eaa42/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/7dfb5d561b06a583fb619661bb87969c0d7d10987f36279c786ed9a6886dd643/contract';
import startContract from '../../snapshots/7dfb5d561b06a583fb619661bb87969c0d7d10987f36279c786ed9a6886dd643/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
