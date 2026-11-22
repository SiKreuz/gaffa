#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/82baecc2180e8cecd5155d7b3af0e61a94d1e7ed99ef8762e5deedd1e13324b8/contract';
import endContract from '../../snapshots/82baecc2180e8cecd5155d7b3af0e61a94d1e7ed99ef8762e5deedd1e13324b8/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f8657ec51ebf9acf8449ee0ed70d2394db8f0f985bf392777600ee630d19f682/contract';
import startContract from '../../snapshots/f8657ec51ebf9acf8449ee0ed70d2394db8f0f985bf392777600ee630d19f682/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
