#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/146dda3472a328eca7b797edb5230a2ef8d54bb80529e6ea7402e3ecdb341833/contract';
import startContract from '../../snapshots/146dda3472a328eca7b797edb5230a2ef8d54bb80529e6ea7402e3ecdb341833/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/77cb03dad0135cc36da335bf81ce51e3281cee27b93a9b00abc615435407def7/contract';
import endContract from '../../snapshots/77cb03dad0135cc36da335bf81ce51e3281cee27b93a9b00abc615435407def7/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
