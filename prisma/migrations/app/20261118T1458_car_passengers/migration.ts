#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/c306425b43ea67313b5b2967337520986355b1d15ff5396fdc0aa171dec06eb8/contract';
import startContract from '../../snapshots/c306425b43ea67313b5b2967337520986355b1d15ff5396fdc0aa171dec06eb8/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/c7222ac9ade92f2a4f604e516dbd7ad8457bc43eb0699dfb05ac641c2b124b59/contract';
import endContract from '../../snapshots/c7222ac9ade92f2a4f604e516dbd7ad8457bc43eb0699dfb05ac641c2b124b59/contract.json' with { type: 'json' };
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
