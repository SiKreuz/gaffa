#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/d5a1ebdda1a940afc139b800bbda5eb9f4e38193cbb3edfc09e8d8dba05e0866/contract';
import endContract from '../../snapshots/d5a1ebdda1a940afc139b800bbda5eb9f4e38193cbb3edfc09e8d8dba05e0866/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/b2921bf8df42fa9a366a41df0126e206a3670b0423813ae2592e2e9c6461f84c/contract';
import startContract from '../../snapshots/b2921bf8df42fa9a366a41df0126e206a3670b0423813ae2592e2e9c6461f84c/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  foreignKey,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: 'ledger_entries',
        columns: [
          col('amount', 'REAL', { notNull: true, codecRef: { codecId: 'sqlite/real@1' } }),
          col('category', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('created_at', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('created_by_id', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('date', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('direction', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('gig_id', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('note', 'TEXT', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'sqlite/text@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          foreignKey(['gig_id'], 'gigs', ['id'], { onDelete: 'restrict' }),
          foreignKey(['created_by_id'], 'users', ['id'], { onDelete: 'setNull' }),
        ],
      }),
      this.createIndex({
        table: 'ledger_entries',
        index: 'ledger_entries_created_by_id_idx_2b1d9a03',
        columns: ['created_by_id'],
      }),
      this.createIndex({
        table: 'ledger_entries',
        index: 'ledger_entries_gig_id_idx_f99649af',
        columns: ['gig_id'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
