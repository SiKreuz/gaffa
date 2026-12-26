#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/bab765cd97db2a5bec33a0344d130a877254142622b1b580ec110012c66b1bf2/contract';
import startContract from '../../snapshots/bab765cd97db2a5bec33a0344d130a877254142622b1b580ec110012c66b1bf2/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/3fc8d8e48377e8ac12b55cb3110c3e8be0c585d9cf684b52cc996b5e8f06c4ac/contract';
import endContract from '../../snapshots/3fc8d8e48377e8ac12b55cb3110c3e8be0c585d9cf684b52cc996b5e8f06c4ac/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
