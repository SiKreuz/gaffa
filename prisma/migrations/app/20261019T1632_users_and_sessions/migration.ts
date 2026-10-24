#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/9708a5cd7c90ad8139885981be22fe85104f485f710263b0bbaa23033641d993/contract';
import startContract from '../../snapshots/9708a5cd7c90ad8139885981be22fe85104f485f710263b0bbaa23033641d993/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/bb158383d7e51bf71a03a162696ed371d7f2a949c96f44d8e33642a856c1d8d3/contract';
import endContract from '../../snapshots/bb158383d7e51bf71a03a162696ed371d7f2a949c96f44d8e33642a856c1d8d3/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  foreignKey,
  lit,
  primaryKey,
  unique,
} from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: 'sessions',
        columns: [
          col('expires_at', 'TEXT', { notNull: true }),
          col('id', 'TEXT', { notNull: true }),
          col('user_id', 'TEXT', { notNull: true }),
        ],
        constraints: [
          primaryKey(['id']),
          foreignKey(['user_id'], 'users', ['id'], { onDelete: 'cascade' }),
        ],
      }),
      this.createTable({
        table: 'users',
        columns: [
          col('created_at', 'TEXT', { notNull: true, default: fn('now()') }),
          col('email', 'TEXT', { notNull: true, default: lit('') }),
          col('id', 'TEXT', { notNull: true }),
          col('last_login_at', 'TEXT', { notNull: true, default: fn('now()') }),
          col('name', 'TEXT', { notNull: true, default: lit('') }),
          col('subject', 'TEXT', { notNull: true }),
        ],
        constraints: [primaryKey(['id']), unique(['subject'])],
      }),
      this.createIndex({
        table: 'sessions',
        index: 'sessions_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
