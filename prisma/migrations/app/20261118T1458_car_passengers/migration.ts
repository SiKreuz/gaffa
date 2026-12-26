#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/cb4e19e056a5f69233075292a9a9f78bde3f80e208734c198606a9a8bc56a6c2/contract';
import startContract from '../../snapshots/cb4e19e056a5f69233075292a9a9f78bde3f80e208734c198606a9a8bc56a6c2/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/d337c5d4213009830a350a6a7fd4cdd494fddd9b677cd6e40a6d58c16cd62490/contract';
import endContract from '../../snapshots/d337c5d4213009830a350a6a7fd4cdd494fddd9b677cd6e40a6d58c16cd62490/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  foreignKey,
  primaryKey,
  unique,
} from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: 'car_passengers',
        columns: [
          col('car_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('gig_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('user_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
        ],
        constraints: [
          primaryKey(['gig_id', 'car_id', 'user_id']),
          unique(['gig_id', 'user_id']),
          foreignKey(['gig_id'], 'gigs', ['id'], { onDelete: 'cascade' }),
          foreignKey(['car_id'], 'cars', ['id'], { onDelete: 'cascade' }),
          foreignKey(['user_id'], 'users', ['id'], { onDelete: 'cascade' }),
        ],
      }),
      this.createIndex({
        table: 'car_passengers',
        index: 'car_passengers_car_id_idx_4e7b9f04',
        columns: ['car_id'],
      }),
      this.createIndex({
        table: 'car_passengers',
        index: 'car_passengers_gig_id_idx_f99649af',
        columns: ['gig_id'],
      }),
      this.createIndex({
        table: 'car_passengers',
        index: 'car_passengers_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
