#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/ee48a85af1c3dd199301abed0b316bcc2835e48d3cc0055eba4fd26d95683212/contract';
import startContract from '../../snapshots/ee48a85af1c3dd199301abed0b316bcc2835e48d3cc0055eba4fd26d95683212/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/b5a6720a83f9854a6ab79155e17a444cd1c7b754ddba4ef291975e5daf6a3bb9/contract';
import endContract from '../../snapshots/b5a6720a83f9854a6ab79155e17a444cd1c7b754ddba4ef291975e5daf6a3bb9/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
