#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/57e31ab2075c6b6efaaafa1c834d4231f2f55ae361851238c1e0314462d401f7/contract';
import endContract from '../../snapshots/57e31ab2075c6b6efaaafa1c834d4231f2f55ae361851238c1e0314462d401f7/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/2dd33045e96423e5fbe2356edd9599cdaf58dc25299ef7f42f094ff3ec3759f0/contract';
import startContract from '../../snapshots/2dd33045e96423e5fbe2356edd9599cdaf58dc25299ef7f42f094ff3ec3759f0/contract.json' with { type: 'json' };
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
        table: 'invoices',
        columns: [
          col('booked_at', 'TEXT', { codecRef: { codecId: 'sqlite/datetime@1' } }),
          col('booked_by_id', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('created_at', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('created_by_id', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('file_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('file_name', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('filed_at', 'TEXT', { codecRef: { codecId: 'sqlite/datetime@1' } }),
          col('filed_by_id', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('mime_type', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('settled_at', 'TEXT', { codecRef: { codecId: 'sqlite/datetime@1' } }),
          col('settled_by_id', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
          col('size', 'INTEGER', { notNull: true, codecRef: { codecId: 'sqlite/integer@1' } }),
          col('user_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          foreignKey(['user_id'], 'users', ['id'], { onDelete: 'restrict' }),
          foreignKey(['created_by_id'], 'users', ['id'], { onDelete: 'setNull' }),
          foreignKey(['filed_by_id'], 'users', ['id'], { onDelete: 'setNull' }),
          foreignKey(['booked_by_id'], 'users', ['id'], { onDelete: 'setNull' }),
          foreignKey(['settled_by_id'], 'users', ['id'], { onDelete: 'setNull' }),
        ],
      }),
      this.createIndex({
        table: 'invoices',
        index: 'invoices_booked_by_id_idx_33f79f0a',
        columns: ['booked_by_id'],
      }),
      this.createIndex({
        table: 'invoices',
        index: 'invoices_created_by_id_idx_2b1d9a03',
        columns: ['created_by_id'],
      }),
      this.createIndex({
        table: 'invoices',
        index: 'invoices_filed_by_id_idx_c5f818d5',
        columns: ['filed_by_id'],
      }),
      this.createIndex({
        table: 'invoices',
        index: 'invoices_settled_by_id_idx_eeae7e93',
        columns: ['settled_by_id'],
      }),
      this.createIndex({
        table: 'invoices',
        index: 'invoices_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.recreateTable({
        tableName: 'shares',
        contractTable: {
          columns: [
            {
              name: 'amount',
              typeSql: 'REAL',
              codecRef: { codecId: 'sqlite/real@1' },
              nullable: false,
            },
            {
              name: 'gig_id',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
            },
            {
              name: 'id',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'invoice_id',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
            },
            {
              name: 'paid_at',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/datetime@1' },
              nullable: true,
            },
            {
              name: 'paid_by_id',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
            },
            {
              name: 'tour_id',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
            },
            {
              name: 'user_id',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
          ],
          primaryKey: { columns: ['id'] },
          uniques: [],
          foreignKeys: [
            {
              columns: ['gig_id'],
              references: { table: 'gigs', columns: ['id'] },
              onDelete: 'restrict',
            },
            {
              columns: ['tour_id'],
              references: { table: 'tours', columns: ['id'] },
              onDelete: 'restrict',
            },
            {
              columns: ['user_id'],
              references: { table: 'users', columns: ['id'] },
              onDelete: 'restrict',
            },
            {
              columns: ['paid_by_id'],
              references: { table: 'users', columns: ['id'] },
              onDelete: 'setNull',
            },
            {
              columns: ['invoice_id'],
              references: { table: 'invoices', columns: ['id'] },
              onDelete: 'restrict',
            },
          ],
        },
        schemaColumnNames: [
          'amount',
          'gig_id',
          'id',
          'paid_at',
          'paid_by_id',
          'tour_id',
          'user_id',
        ],
        indexes: [
          { name: 'shares_gig_id_idx_f99649af', columns: ['gig_id'] },
          { name: 'shares_invoice_id_idx_a3b7555d', columns: ['invoice_id'] },
          { name: 'shares_paid_by_id_idx_dc90a31b', columns: ['paid_by_id'] },
          { name: 'shares_tour_id_idx_be575d54', columns: ['tour_id'] },
          { name: 'shares_user_id_idx_6c952402', columns: ['user_id'] },
        ],
        summary:
          'Recreates table shares to apply schema changes: database/shares/foreign-key:invoice_id->.invoices(id); database/shares/column:invoice_id',
        postchecks: [
          {
            description: 'verify "invoice_id" nullability on "shares"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('shares') WHERE name = 'invoice_id' AND "notnull" = 0`,
          },
          {
            description: 'verify foreign key (gig_id) → gigs(id) on "shares"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('shares') f WHERE f."table" = 'gigs' AND f.on_delete = 'RESTRICT' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('gig_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify foreign key (tour_id) → tours(id) on "shares"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('shares') f WHERE f."table" = 'tours' AND f.on_delete = 'RESTRICT' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('tour_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify foreign key (user_id) → users(id) on "shares"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('shares') f WHERE f."table" = 'users' AND f.on_delete = 'RESTRICT' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('user_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify foreign key (paid_by_id) → users(id) on "shares"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('shares') f WHERE f."table" = 'users' AND f.on_delete = 'SET NULL' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('paid_by_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify foreign key (invoice_id) → invoices(id) on "shares"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('shares') f WHERE f."table" = 'invoices' AND f.on_delete = 'RESTRICT' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('invoice_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify "shares" has exactly 5 foreign keys',
            sql: "SELECT (SELECT COUNT(DISTINCT id) FROM pragma_foreign_key_list('shares')) = 5",
          },
        ],
        operationClass: 'widening',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
