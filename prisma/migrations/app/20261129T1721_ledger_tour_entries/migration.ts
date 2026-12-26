#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/b5e94d19b0d711bde02c346f77484cb634af7a5b96e11999f80ed4096a2aa3eb/contract';
import startContract from '../../snapshots/b5e94d19b0d711bde02c346f77484cb634af7a5b96e11999f80ed4096a2aa3eb/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/8c8cb3133f45d8652c152de67ed4a9ebe140f37fc785717bf341986341de1ab8/contract';
import endContract from '../../snapshots/8c8cb3133f45d8652c152de67ed4a9ebe140f37fc785717bf341986341de1ab8/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.recreateTable({
        tableName: 'ledger_entries',
        contractTable: {
          columns: [
            {
              name: 'amount',
              typeSql: 'REAL',
              codecRef: { codecId: 'sqlite/real@1' },
              nullable: false,
            },
            {
              name: 'category',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'created_at',
              typeSql: 'TEXT',
              default: { kind: 'function', expression: sql`now()` },
              codecRef: { codecId: 'sqlite/datetime@1' },
              nullable: false,
            },
            {
              name: 'created_by_id',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
            },
            {
              name: 'date',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'direction',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'file_id',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
            },
            {
              name: 'file_name',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
            },
            {
              name: 'gig_id',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
            },
            {
              name: 'held_by_id',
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
              name: 'mime_type',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
            },
            {
              name: 'note',
              typeSql: 'TEXT',
              default: { kind: 'literal', value: '' },
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'settled_at',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/datetime@1' },
              nullable: true,
            },
            {
              name: 'settled_by_id',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
            },
            {
              name: 'size',
              typeSql: 'INTEGER',
              codecRef: { codecId: 'sqlite/integer@1' },
              nullable: true,
            },
            {
              name: 'tour_id',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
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
              columns: ['held_by_id'],
              references: { table: 'users', columns: ['id'] },
              onDelete: 'restrict',
            },
            {
              columns: ['settled_by_id'],
              references: { table: 'users', columns: ['id'] },
              onDelete: 'setNull',
            },
            {
              columns: ['created_by_id'],
              references: { table: 'users', columns: ['id'] },
              onDelete: 'setNull',
            },
          ],
        },
        schemaColumnNames: [
          'amount',
          'category',
          'created_at',
          'created_by_id',
          'date',
          'direction',
          'file_id',
          'file_name',
          'gig_id',
          'held_by_id',
          'id',
          'mime_type',
          'note',
          'settled_at',
          'settled_by_id',
          'size',
        ],
        indexes: [
          {
            name: 'ledger_entries_created_by_id_idx_2b1d9a03',
            columns: ['created_by_id'],
          },
          { name: 'ledger_entries_gig_id_idx_f99649af', columns: ['gig_id'] },
          { name: 'ledger_entries_held_by_id_idx_2887eec0', columns: ['held_by_id'] },
          {
            name: 'ledger_entries_settled_by_id_idx_eeae7e93',
            columns: ['settled_by_id'],
          },
          { name: 'ledger_entries_tour_id_idx_be575d54', columns: ['tour_id'] },
        ],
        summary:
          'Recreates table ledger_entries to apply schema changes: database/ledger_entries/foreign-key:tour_id->.tours(id); database/ledger_entries/column:tour_id',
        postchecks: [
          {
            description: 'verify "tour_id" nullability on "ledger_entries"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('ledger_entries') WHERE name = 'tour_id' AND "notnull" = 0`,
          },
          {
            description: 'verify foreign key (gig_id) → gigs(id) on "ledger_entries"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('ledger_entries') f WHERE f."table" = 'gigs' AND f.on_delete = 'RESTRICT' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('gig_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify foreign key (tour_id) → tours(id) on "ledger_entries"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('ledger_entries') f WHERE f."table" = 'tours' AND f.on_delete = 'RESTRICT' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('tour_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify foreign key (held_by_id) → users(id) on "ledger_entries"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('ledger_entries') f WHERE f."table" = 'users' AND f.on_delete = 'RESTRICT' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('held_by_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify foreign key (settled_by_id) → users(id) on "ledger_entries"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('ledger_entries') f WHERE f."table" = 'users' AND f.on_delete = 'SET NULL' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('settled_by_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify foreign key (created_by_id) → users(id) on "ledger_entries"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('ledger_entries') f WHERE f."table" = 'users' AND f.on_delete = 'SET NULL' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('created_by_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify "ledger_entries" has exactly 5 foreign keys',
            sql: "SELECT (SELECT COUNT(DISTINCT id) FROM pragma_foreign_key_list('ledger_entries')) = 5",
          },
        ],
        operationClass: 'widening',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
