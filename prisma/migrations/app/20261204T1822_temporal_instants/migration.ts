#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/fb4fa29a50bc42c2f3f42723353ed6fb2192b0a534684c2d51293b62538aeadc/contract';
import endContract from '../../snapshots/fb4fa29a50bc42c2f3f42723353ed6fb2192b0a534684c2d51293b62538aeadc/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/0cb54f8be6c121291c455fed72fd036df39eb309ba5b34f66eb7382cde152843/contract';
import startContract from '../../snapshots/0cb54f8be6c121291c455fed72fd036df39eb309ba5b34f66eb7382cde152843/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
