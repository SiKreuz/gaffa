#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/13dc6e4ee25d690e7b4327c1988703af6c72f3c1c051579b03e27960b4e6aeae/contract';
import endContract from '../../snapshots/13dc6e4ee25d690e7b4327c1988703af6c72f3c1c051579b03e27960b4e6aeae/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/77cb03dad0135cc36da335bf81ce51e3281cee27b93a9b00abc615435407def7/contract';
import startContract from '../../snapshots/77cb03dad0135cc36da335bf81ce51e3281cee27b93a9b00abc615435407def7/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
