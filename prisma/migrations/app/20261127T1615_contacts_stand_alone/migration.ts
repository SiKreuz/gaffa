#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/0e694bc4f77097e92d2ea74bdcfef7c5248dbda3456bc09a069f7e310a35acce/contract';
import startContract from '../../snapshots/0e694bc4f77097e92d2ea74bdcfef7c5248dbda3456bc09a069f7e310a35acce/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/47c7bc25710bd179f020489bead7830caf2a11ceb08b2dbcc08e12d7a4df0f1e/contract';
import endContract from '../../snapshots/47c7bc25710bd179f020489bead7830caf2a11ceb08b2dbcc08e12d7a4df0f1e/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  dataTransform,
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
        table: 'act_contacts',
        columns: [
          col('act_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('contact_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
        ],
        constraints: [
          primaryKey(['act_id', 'contact_id']),
          foreignKey(['act_id'], 'acts', ['id'], { onDelete: 'cascade' }),
          foreignKey(['contact_id'], 'contacts', ['id'], { onDelete: 'cascade' }),
        ],
      }),
      this.createTable({
        table: 'venue_contacts',
        columns: [
          col('contact_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('venue_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
        ],
        constraints: [
          primaryKey(['venue_id', 'contact_id']),
          foreignKey(['venue_id'], 'venues', ['id'], { onDelete: 'cascade' }),
          foreignKey(['contact_id'], 'contacts', ['id'], { onDelete: 'cascade' }),
        ],
      }),
      this.createIndex({
        table: 'act_contacts',
        index: 'act_contacts_act_id_idx_18c1a47a',
        columns: ['act_id'],
      }),
      this.createIndex({
        table: 'act_contacts',
        index: 'act_contacts_contact_id_idx_f6f6ad79',
        columns: ['contact_id'],
      }),
      this.createIndex({
        table: 'venue_contacts',
        index: 'venue_contacts_contact_id_idx_f6f6ad79',
        columns: ['contact_id'],
      }),
      this.createIndex({
        table: 'venue_contacts',
        index: 'venue_contacts_venue_id_idx_7506cf3f',
        columns: ['venue_id'],
      }),
      dataTransform({
        id: 'assign-contacts-to-their-venue',
        label: 'Assign every venue contact to its venue',
        table: 'venue_contacts',
        description: 'The former owner venue becomes the first assignment',
        run: () => `INSERT INTO "venue_contacts" ("venue_id", "contact_id")
          SELECT "venue_id", "id" FROM "contacts" WHERE "venue_id" IS NOT NULL`,
      }),
      dataTransform({
        id: 'assign-contacts-to-their-act',
        label: 'Assign every band contact to its band',
        table: 'act_contacts',
        description: 'The former owner band becomes the first assignment',
        run: () => `INSERT INTO "act_contacts" ("act_id", "contact_id")
          SELECT "act_id", "id" FROM "contacts" WHERE "act_id" IS NOT NULL`,
      }),
      this.recreateTable({
        tableName: 'contacts',
        contractTable: {
          columns: [
            {
              name: 'created_at',
              typeSql: 'TEXT',
              default: { kind: 'function', expression: sql`now()` },
              codecRef: { codecId: 'sqlite/datetime@1' },
              nullable: false,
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
              name: 'name',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'notes',
              typeSql: 'TEXT',
              default: { kind: 'literal', value: '' },
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'phone',
              typeSql: 'TEXT',
              default: { kind: 'literal', value: '' },
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'roles',
              typeSql: 'TEXT',
              default: { kind: 'literal', value: '[]' },
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
          ],
          primaryKey: { columns: ['id'] },
          uniques: [],
          foreignKeys: [],
        },
        schemaColumnNames: [
          'act_id',
          'created_at',
          'email',
          'id',
          'name',
          'notes',
          'phone',
          'roles',
          'venue_id',
        ],
        indexes: [],
        summary:
          'Recreates table contacts to apply schema changes: database/contacts/foreign-key:venue_id->.venues(id); database/contacts/foreign-key:act_id->.acts(id)',
        postchecks: [
          {
            description: 'verify "contacts" has exactly 0 foreign keys',
            sql: "SELECT (SELECT COUNT(DISTINCT id) FROM pragma_foreign_key_list('contacts')) = 0",
          },
        ],
        operationClass: 'destructive',
      }),
      this.dropColumn({ table: 'contacts', column: 'act_id' }),
      this.dropColumn({ table: 'contacts', column: 'venue_id' }),
      this.dropIndex({ table: 'contacts', index: 'contacts_act_id_idx_18c1a47a' }),
      this.dropIndex({ table: 'contacts', index: 'contacts_venue_id_idx_7506cf3f' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
