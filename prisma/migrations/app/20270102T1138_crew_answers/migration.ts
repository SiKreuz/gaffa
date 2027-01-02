#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/21f06b725375b373a1b71afbd326fe2ff2fda629319d4df999d9cc5b6ce32a49/contract';
import startContract from '../../snapshots/21f06b725375b373a1b71afbd326fe2ff2fda629319d4df999d9cc5b6ce32a49/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/2df9288172778748e1a48504af5d9a4f42a56176db41b54f91bc8124871d8674/contract';
import endContract from '../../snapshots/2df9288172778748e1a48504af5d9a4f42a56176db41b54f91bc8124871d8674/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  foreignKey,
  primaryKey,
  sql,
} from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: 'crew_answers',
        columns: [
          col('answer', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('answered_at', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime-temporal@1' },
          }),
          col('gig_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('user_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
        ],
        constraints: [
          primaryKey(['gig_id', 'user_id']),
          foreignKey(['gig_id'], 'gigs', ['id'], { onDelete: 'cascade' }),
          foreignKey(['user_id'], 'users', ['id'], { onDelete: 'cascade' }),
        ],
      }),
      this.createIndex({
        table: 'crew_answers',
        index: 'crew_answers_gig_id_idx_f99649af',
        columns: ['gig_id'],
      }),
      this.createIndex({
        table: 'crew_answers',
        index: 'crew_answers_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
