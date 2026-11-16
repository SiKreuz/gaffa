#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/52db0d6f8301f454611e9c96ebef8b22ad794980955707293dc6eb965b757e8e/contract';
import endContract from '../../snapshots/52db0d6f8301f454611e9c96ebef8b22ad794980955707293dc6eb965b757e8e/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/916659cb05ebc1f92c811ce8f56162450fb7e2462e7c74068a17ab7fce821ba7/contract';
import startContract from '../../snapshots/916659cb05ebc1f92c811ce8f56162450fb7e2462e7c74068a17ab7fce821ba7/contract.json' with { type: 'json' };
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
