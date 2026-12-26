#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/8064893e0e4349786fa575d0d77846ea64501341ffbbcb14a97b0bdba4322e4f/contract';
import startContract from '../../snapshots/8064893e0e4349786fa575d0d77846ea64501341ffbbcb14a97b0bdba4322e4f/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/22d995ffa26bc318996474a9b1f2f2621547983ddd1ce78976b5b18464f34c16/contract';
import endContract from '../../snapshots/22d995ffa26bc318996474a9b1f2f2621547983ddd1ce78976b5b18464f34c16/contract.json' with { type: 'json' };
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
          'gig_id',
          'id',
          'note',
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
        ],
        summary:
          'Recreates table ledger_entries to apply schema changes: database/ledger_entries/foreign-key:held_by_id->.users(id); database/ledger_entries/foreign-key:settled_by_id->.users(id); database/ledger_entries/column:file_id; database/ledger_entries/column:file_name; database/ledger_entries/column:held_by_id; database/ledger_entries/column:mime_type; database/ledger_entries/column:settled_at; database/ledger_entries/column:settled_by_id; database/ledger_entries/column:size',
        postchecks: [
          {
            description: 'verify "file_id" nullability on "ledger_entries"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('ledger_entries') WHERE name = 'file_id' AND "notnull" = 0`,
          },
          {
            description: 'verify "file_name" nullability on "ledger_entries"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('ledger_entries') WHERE name = 'file_name' AND "notnull" = 0`,
          },
          {
            description: 'verify "held_by_id" nullability on "ledger_entries"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('ledger_entries') WHERE name = 'held_by_id' AND "notnull" = 0`,
          },
          {
            description: 'verify "mime_type" nullability on "ledger_entries"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('ledger_entries') WHERE name = 'mime_type' AND "notnull" = 0`,
          },
          {
            description: 'verify "settled_at" nullability on "ledger_entries"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('ledger_entries') WHERE name = 'settled_at' AND "notnull" = 0`,
          },
          {
            description: 'verify "settled_by_id" nullability on "ledger_entries"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('ledger_entries') WHERE name = 'settled_by_id' AND "notnull" = 0`,
          },
          {
            description: 'verify "size" nullability on "ledger_entries"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('ledger_entries') WHERE name = 'size' AND "notnull" = 0`,
          },
          {
            description: 'verify foreign key (gig_id) → gigs(id) on "ledger_entries"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('ledger_entries') f WHERE f."table" = 'gigs' AND f.on_delete = 'RESTRICT' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('gig_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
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
            description: 'verify "ledger_entries" has exactly 4 foreign keys',
            sql: "SELECT (SELECT COUNT(DISTINCT id) FROM pragma_foreign_key_list('ledger_entries')) = 4",
          },
        ],
        operationClass: 'widening',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
