#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/2ae79841ac2ff63eca49c77df0a4de499ccb338855f0e4f61c63fec1c0199d4c/contract';
import endContract from '../../snapshots/2ae79841ac2ff63eca49c77df0a4de499ccb338855f0e4f61c63fec1c0199d4c/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d371bcd22c7f212b88f3b13182ec758775bb35c0fc540cf378c5bb4a7db901bf/contract';
import startContract from '../../snapshots/d371bcd22c7f212b88f3b13182ec758775bb35c0fc540cf378c5bb4a7db901bf/contract.json' with { type: 'json' };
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
        table: 'rehearsal_series_auto_yes',
        columns: [
          col('created_at', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('series_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('user_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
        ],
        constraints: [
          primaryKey(['series_id', 'user_id']),
          foreignKey(['series_id'], 'rehearsal_series', ['id'], { onDelete: 'cascade' }),
          foreignKey(['user_id'], 'users', ['id'], { onDelete: 'cascade' }),
        ],
      }),
      this.createIndex({
        table: 'rehearsal_series_auto_yes',
        index: 'rehearsal_series_auto_yes_series_id_idx_57e32972',
        columns: ['series_id'],
      }),
      this.createIndex({
        table: 'rehearsal_series_auto_yes',
        index: 'rehearsal_series_auto_yes_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
