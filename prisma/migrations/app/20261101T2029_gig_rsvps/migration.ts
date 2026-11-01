#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/4a2dcb1b2716c3ddf746f42e9e78dc96a4be897d2a241d55ac60ba5e877bef7a/contract';
import endContract from '../../snapshots/4a2dcb1b2716c3ddf746f42e9e78dc96a4be897d2a241d55ac60ba5e877bef7a/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/98a6c20c4011cf79c7b6f2c4e7edcea03a86ba37ed9685ad7639d07c78c150bf/contract';
import startContract from '../../snapshots/98a6c20c4011cf79c7b6f2c4e7edcea03a86ba37ed9685ad7639d07c78c150bf/contract.json' with { type: 'json' };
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
        table: 'gig_rsvps',
        columns: [
          col('answer', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('answered_at', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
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
        table: 'gig_rsvps',
        index: 'gig_rsvps_gig_id_idx_f99649af',
        columns: ['gig_id'],
      }),
      this.createIndex({
        table: 'gig_rsvps',
        index: 'gig_rsvps_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
