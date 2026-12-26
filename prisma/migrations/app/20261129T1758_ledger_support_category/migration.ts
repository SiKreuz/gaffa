#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/a96205ca0e70840f0b77c9cc1d1efe03ab682ba70eb5aa537989e84ab76a3852/contract';
import startContract from '../../snapshots/a96205ca0e70840f0b77c9cc1d1efe03ab682ba70eb5aa537989e84ab76a3852/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/eb9c88d404d3921c62022e622a328e13ec0e8a445d81181393c6a7b35478119d/contract';
import endContract from '../../snapshots/eb9c88d404d3921c62022e622a328e13ec0e8a445d81181393c6a7b35478119d/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
