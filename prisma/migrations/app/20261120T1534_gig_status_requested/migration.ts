#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/bab776f207a9b3d778b1dab6e2628fb3280ce0a989094dc65e237893d4ee1f26/contract';
import endContract from '../../snapshots/bab776f207a9b3d778b1dab6e2628fb3280ce0a989094dc65e237893d4ee1f26/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/c7222ac9ade92f2a4f604e516dbd7ad8457bc43eb0699dfb05ac641c2b124b59/contract';
import startContract from '../../snapshots/c7222ac9ade92f2a4f604e516dbd7ad8457bc43eb0699dfb05ac641c2b124b59/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
