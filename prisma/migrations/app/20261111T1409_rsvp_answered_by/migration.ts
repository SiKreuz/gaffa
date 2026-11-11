#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/4d481b7c4d73e133b6ca3422b0e64fec2b5b8e1f8911cbb64256d05e00e0fa8d/contract';
import endContract from '../../snapshots/4d481b7c4d73e133b6ca3422b0e64fec2b5b8e1f8911cbb64256d05e00e0fa8d/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/cb45c2f952a809640c13c375028fae0c253a4ddfb2c9d79e0f69f7e44bbfd9bf/contract';
import startContract from '../../snapshots/cb45c2f952a809640c13c375028fae0c253a4ddfb2c9d79e0f69f7e44bbfd9bf/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.recreateTable({
        tableName: 'gig_rsvps',
        contractTable: {
          columns: [
            {
              name: 'answer',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'answered_at',
              typeSql: 'TEXT',
              default: { kind: 'function', expression: sql`now()` },
              codecRef: { codecId: 'sqlite/datetime@1' },
              nullable: false,
            },
            {
              name: 'answered_by_id',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
            },
            {
              name: 'gig_id',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'user_id',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
          ],
          primaryKey: { columns: ['gig_id', 'user_id'] },
          uniques: [],
          foreignKeys: [
            {
              columns: ['gig_id'],
              references: { table: 'gigs', columns: ['id'] },
              onDelete: 'cascade',
            },
            {
              columns: ['user_id'],
              references: { table: 'users', columns: ['id'] },
              onDelete: 'cascade',
            },
            {
              columns: ['answered_by_id'],
              references: { table: 'users', columns: ['id'] },
              onDelete: 'setNull',
            },
          ],
        },
        schemaColumnNames: ['answer', 'answered_at', 'gig_id', 'user_id'],
        indexes: [
          { name: 'gig_rsvps_answered_by_id_idx_f515ce81', columns: ['answered_by_id'] },
          { name: 'gig_rsvps_gig_id_idx_f99649af', columns: ['gig_id'] },
          { name: 'gig_rsvps_user_id_idx_6c952402', columns: ['user_id'] },
        ],
        summary:
          'Recreates table gig_rsvps to apply schema changes: database/gig_rsvps/foreign-key:answered_by_id->.users(id); database/gig_rsvps/column:answered_by_id',
        postchecks: [
          {
            description: 'verify "answered_by_id" nullability on "gig_rsvps"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('gig_rsvps') WHERE name = 'answered_by_id' AND "notnull" = 0`,
          },
          {
            description: 'verify foreign key (gig_id) → gigs(id) on "gig_rsvps"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('gig_rsvps') f WHERE f."table" = 'gigs' AND f.on_delete = 'CASCADE' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('gig_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify foreign key (user_id) → users(id) on "gig_rsvps"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('gig_rsvps') f WHERE f."table" = 'users' AND f.on_delete = 'CASCADE' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('user_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify foreign key (answered_by_id) → users(id) on "gig_rsvps"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('gig_rsvps') f WHERE f."table" = 'users' AND f.on_delete = 'SET NULL' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('answered_by_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify "gig_rsvps" has exactly 3 foreign keys',
            sql: "SELECT (SELECT COUNT(DISTINCT id) FROM pragma_foreign_key_list('gig_rsvps')) = 3",
          },
        ],
        operationClass: 'widening',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
