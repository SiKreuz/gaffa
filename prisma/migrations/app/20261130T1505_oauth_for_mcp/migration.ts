#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/146dda3472a328eca7b797edb5230a2ef8d54bb80529e6ea7402e3ecdb341833/contract';
import endContract from '../../snapshots/146dda3472a328eca7b797edb5230a2ef8d54bb80529e6ea7402e3ecdb341833/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/cc1390ed421823884603c1dce32695aaee7122a39029fa008715d689c726a447/contract';
import startContract from '../../snapshots/cc1390ed421823884603c1dce32695aaee7122a39029fa008715d689c726a447/contract.json' with { type: 'json' };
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
