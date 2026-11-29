#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/8666779aa40951269daafc461811ad798e945bcaecfa9299e39d2c2ab0da4b78/contract';
import startContract from '../../snapshots/8666779aa40951269daafc461811ad798e945bcaecfa9299e39d2c2ab0da4b78/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/ca3081d3c4178ac844eabe8194dc7d94f883b6f8588ec43944597b6b726316a7/contract';
import endContract from '../../snapshots/ca3081d3c4178ac844eabe8194dc7d94f883b6f8588ec43944597b6b726316a7/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
