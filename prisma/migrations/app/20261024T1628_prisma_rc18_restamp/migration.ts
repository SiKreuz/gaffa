#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/604f0cb3397e89f0a05bf10f4883479252e6850467677d1f29f5cc1edb0cc629/contract';
import startContract from '../../snapshots/604f0cb3397e89f0a05bf10f4883479252e6850467677d1f29f5cc1edb0cc629/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/d363034ac7b71f868e0485ab0725bb7c3f8366c096defeffe7b391d30bd29e67/contract';
import endContract from '../../snapshots/d363034ac7b71f868e0485ab0725bb7c3f8366c096defeffe7b391d30bd29e67/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
