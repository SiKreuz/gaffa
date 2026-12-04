#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/5da890a08a6c6fb47a24431e4da397606148fd34454102b5443d1ac037753fec/contract';
import endContract from '../../snapshots/5da890a08a6c6fb47a24431e4da397606148fd34454102b5443d1ac037753fec/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/7257c23aa958d04fdb0a4a381db99409844d42e2df88839078390a70194dbab2/contract';
import startContract from '../../snapshots/7257c23aa958d04fdb0a4a381db99409844d42e2df88839078390a70194dbab2/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
