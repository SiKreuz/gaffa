#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/9e0928617268142676b04cdc75b18866715e710770e19363df83cbe5656ba819/contract';
import endContract from '../../snapshots/9e0928617268142676b04cdc75b18866715e710770e19363df83cbe5656ba819/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d337c5d4213009830a350a6a7fd4cdd494fddd9b677cd6e40a6d58c16cd62490/contract';
import startContract from '../../snapshots/d337c5d4213009830a350a6a7fd4cdd494fddd9b677cd6e40a6d58c16cd62490/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
