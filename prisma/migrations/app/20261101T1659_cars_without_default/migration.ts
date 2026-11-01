#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/0e06a9cbaaba41f8c74286f822a3b39efadece7095ebfb8284d6d4aecc521b63/contract';
import startContract from '../../snapshots/0e06a9cbaaba41f8c74286f822a3b39efadece7095ebfb8284d6d4aecc521b63/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/603cde1ad2840fd60deea1430877cae451813089c0ac41b33d74a63c85a4bb1b/contract';
import endContract from '../../snapshots/603cde1ad2840fd60deea1430877cae451813089c0ac41b33d74a63c85a4bb1b/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropColumn({ table: 'cars', column: 'standard' })];
  }
}

MigrationCLI.run(import.meta.url, M);
