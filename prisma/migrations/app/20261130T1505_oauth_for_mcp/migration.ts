#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/b6e8009b2826449af31f4fb0bfbaf77f5999915f95f939cc838b4bb475304a8f/contract';
import endContract from '../../snapshots/b6e8009b2826449af31f4fb0bfbaf77f5999915f95f939cc838b4bb475304a8f/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/06156379c1ea8b7a41f1341acd65cf7fb4979e70cdbd0a557615338b03568226/contract';
import startContract from '../../snapshots/06156379c1ea8b7a41f1341acd65cf7fb4979e70cdbd0a557615338b03568226/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  foreignKey,
  primaryKey,
  sql,
  unique,
} from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: 'oauth_clients',
        columns: [
          col('created_at', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('last_used_at', 'TEXT', { codecRef: { codecId: 'sqlite/datetime@1' } }),
          col('name', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('redirect_uris', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        table: 'oauth_codes',
        columns: [
          col('client_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('code_challenge', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('expires_at', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/datetime@1' } }),
          col('id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('redirect_uri', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('user_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          foreignKey(['client_id'], 'oauth_clients', ['id'], { onDelete: 'cascade' }),
          foreignKey(['user_id'], 'users', ['id'], { onDelete: 'cascade' }),
        ],
      }),
      this.createTable({
        table: 'oauth_grants',
        columns: [
          col('access_expires_at', 'TEXT', {
            notNull: true,
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('access_hash', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('client_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('created_at', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('last_used_at', 'TEXT', { codecRef: { codecId: 'sqlite/datetime@1' } }),
          col('refresh_expires_at', 'TEXT', {
            notNull: true,
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('refresh_hash', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('refreshed_at', 'TEXT', { codecRef: { codecId: 'sqlite/datetime@1' } }),
          col('spent_refresh_hash', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('user_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          unique(['access_hash']),
          unique(['refresh_hash']),
          unique(['spent_refresh_hash']),
          foreignKey(['client_id'], 'oauth_clients', ['id'], { onDelete: 'cascade' }),
          foreignKey(['user_id'], 'users', ['id'], { onDelete: 'cascade' }),
        ],
      }),
      this.createIndex({
        table: 'oauth_codes',
        index: 'oauth_codes_client_id_idx_1bb5a570',
        columns: ['client_id'],
      }),
      this.createIndex({
        table: 'oauth_codes',
        index: 'oauth_codes_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        table: 'oauth_grants',
        index: 'oauth_grants_client_id_idx_1bb5a570',
        columns: ['client_id'],
      }),
      this.createIndex({
        table: 'oauth_grants',
        index: 'oauth_grants_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
