#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/fb4fa29a50bc42c2f3f42723353ed6fb2192b0a534684c2d51293b62538aeadc/contract';
import startContract from '../../snapshots/fb4fa29a50bc42c2f3f42723353ed6fb2192b0a534684c2d51293b62538aeadc/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/868086af30abe3a7ab9a10c5607bb4c01cff436ad8f997fc28d8c86b04cf727d/contract';
import endContract from '../../snapshots/868086af30abe3a7ab9a10c5607bb4c01cff436ad8f997fc28d8c86b04cf727d/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
