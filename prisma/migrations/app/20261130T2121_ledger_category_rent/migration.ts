#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/e7479ebc487f900801ca26315bcc8ff568ff2be5908322382b76d1bfcd45a088/contract';
import endContract from '../../snapshots/e7479ebc487f900801ca26315bcc8ff568ff2be5908322382b76d1bfcd45a088/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/b5a6720a83f9854a6ab79155e17a444cd1c7b754ddba4ef291975e5daf6a3bb9/contract';
import startContract from '../../snapshots/b5a6720a83f9854a6ab79155e17a444cd1c7b754ddba4ef291975e5daf6a3bb9/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
