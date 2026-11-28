#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/b227c475c724fb7f1c8c295f2edab5ca31fa52ac5743fcaa6439ca074505de8f/contract';
import endContract from '../../snapshots/b227c475c724fb7f1c8c295f2edab5ca31fa52ac5743fcaa6439ca074505de8f/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/da9eea3cea1fbe85cbf75f1615bdc987f1c702283ab0a17e5068336af29f2d0d/contract';
import startContract from '../../snapshots/da9eea3cea1fbe85cbf75f1615bdc987f1c702283ab0a17e5068336af29f2d0d/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.recreateTable({
        tableName: 'users',
        contractTable: {
          columns: [
            {
              name: 'avatar_type',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
            },
            {
              name: 'avatar_updated_at',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/datetime@1' },
              nullable: true,
            },
            {
              name: 'calendar_token',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
            },
            {
              name: 'created_at',
              typeSql: 'TEXT',
              default: { kind: 'function', expression: sql`now()` },
              codecRef: { codecId: 'sqlite/datetime@1' },
              nullable: false,
            },
            {
              name: 'deleted_at',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/datetime@1' },
              nullable: true,
            },
            {
              name: 'email',
              typeSql: 'TEXT',
              default: { kind: 'literal', value: '' },
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'id',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'last_login_at',
              typeSql: 'TEXT',
              default: { kind: 'function', expression: sql`now()` },
              codecRef: { codecId: 'sqlite/datetime@1' },
              nullable: false,
            },
            {
              name: 'locale',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
            },
            {
              name: 'name',
              typeSql: 'TEXT',
              default: { kind: 'literal', value: '' },
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'role',
              typeSql: 'TEXT',
              default: { kind: 'literal', value: 'viewer' },
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'subject',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
            },
          ],
          primaryKey: { columns: ['id'] },
          uniques: [{ columns: ['subject'] }, { columns: ['calendar_token'] }],
          foreignKeys: [],
        },
        schemaColumnNames: [
          'avatar_type',
          'avatar_updated_at',
          'calendar_token',
          'created_at',
          'deleted_at',
          'email',
          'id',
          'last_login_at',
          'locale',
          'name',
          'role',
          'subject',
        ],
        indexes: [],
        summary: 'Recreates table users to apply schema changes: database/users/column:subject',
        postchecks: [
          {
            description: 'verify "subject" nullability on "users"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('users') WHERE name = 'subject' AND "notnull" = 0`,
          },
        ],
        operationClass: 'widening',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
