#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/69b88dfdb44a197f1528e5b8afccc33f30089c5f944469c4e0fba6f846639c71/contract';
import startContract from '../../snapshots/69b88dfdb44a197f1528e5b8afccc33f30089c5f944469c4e0fba6f846639c71/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/a4de5c02f87ea3d36187f9288d4f0989296f0af662faca27d13821061b53c1ff/contract';
import endContract from '../../snapshots/a4de5c02f87ea3d36187f9288d4f0989296f0af662faca27d13821061b53c1ff/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, dataTransform } from '@prisma/orm-sqlite/migration';

const folds: [string, string][] = [
  ['ÄÀÁÂäàáâ', 'a'],
  ['ÖÒÓÔöòóô', 'o'],
  ['ÜÙÚÛüùúû', 'u'],
  ['ÉÈÊËéèêë', 'e'],
  ['ÍÌÎÏíìîï', 'i'],
  ['Çç', 'c'],
  ['Ññ', 'n'],
  ['ß', 'ss'],
];

// SQLite's lower() is ASCII-only; this mirrors the app's base-sensitivity collator for common letters.
function nameKey(column: string): string {
  let expr = `trim(${column})`;
  for (const [letters, base] of folds) {
    for (const letter of letters) {
      expr = `replace(${expr}, '${letter}', '${base}')`;
    }
  }
  return `lower(${expr})`;
}

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      dataTransform({
        id: 'create-acts-for-lineup-rows',
        label: 'Create a band for every unknown line-up name',
        table: 'acts',
        description: 'Line-up rows become bands; a name no band has yet becomes a new band',
        run: () => `INSERT INTO "acts" ("id", "name", "link")
          SELECT lower(hex(randomblob(16))), MIN(trim(s."name")), MAX(s."link")
          FROM "support_acts" s
          WHERE s."act_id" IS NULL AND trim(s."name") <> ''
            AND NOT EXISTS (SELECT 1 FROM "acts" a WHERE ${nameKey('a."name"')} = ${nameKey('s."name"')})
          GROUP BY ${nameKey('s."name"')}`,
      }),
      dataTransform({
        id: 'link-lineup-rows-to-acts',
        label: 'Link every line-up row to its band',
        table: 'support_acts',
        description: 'Rows without a band get the band of the same name',
        run: () => `UPDATE "support_acts" SET "act_id" = (
            SELECT a."id" FROM "acts" a WHERE ${nameKey('a."name"')} = ${nameKey('"support_acts"."name"')} LIMIT 1
          ) WHERE "act_id" IS NULL`,
      }),
      dataTransform({
        id: 'copy-lineup-links-to-acts',
        label: 'Copy line-up links to bands without one',
        table: 'acts',
        description: 'The row link moves to the band',
        run: () => `UPDATE "acts" SET "link" = (
            SELECT s."link" FROM "support_acts" s WHERE s."act_id" = "acts"."id" AND s."link" <> '' LIMIT 1
          ) WHERE "link" = '' AND EXISTS (
            SELECT 1 FROM "support_acts" s WHERE s."act_id" = "acts"."id" AND s."link" <> ''
          )`,
      }),
      dataTransform({
        id: 'copy-lineup-contacts-to-act-notes',
        label: 'Append line-up contacts to the band notes',
        table: 'acts',
        description: 'The free-text row contact is dropped; its text stays in the band notes',
        run: () => `UPDATE "acts" SET "notes" = substr(trim("notes" || char(10) || (
            SELECT group_concat(c, char(10)) FROM (
              SELECT DISTINCT s."contact" AS c FROM "support_acts" s WHERE s."act_id" = "acts"."id" AND s."contact" <> ''
            )
          ), char(10)), 1, 5000) WHERE EXISTS (
            SELECT 1 FROM "support_acts" s WHERE s."act_id" = "acts"."id" AND s."contact" <> ''
          )`,
      }),
      dataTransform({
        id: 'drop-nameless-lineup-rows',
        label: 'Drop line-up rows without a name',
        table: 'support_acts',
        description: 'A row with an empty name has no band to point to',
        run: () => `DELETE FROM "support_acts" WHERE "act_id" IS NULL`,
      }),
      this.recreateTable({
        tableName: 'support_acts',
        contractTable: {
          columns: [
            {
              name: 'act_id',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'gig_id',
              typeSql: 'TEXT',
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
              name: 'position',
              typeSql: 'INTEGER',
              codecRef: { codecId: 'sqlite/integer@1' },
              nullable: false,
            },
            {
              name: 'shares_backline',
              typeSql: 'INTEGER',
              default: { kind: 'literal', value: '0' },
              codecRef: { codecId: 'sqlite/integer@1' },
              nullable: false,
            },
            {
              name: 'stage_time',
              typeSql: 'TEXT',
              default: { kind: 'literal', value: '' },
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
              onDelete: 'cascade',
            },
            {
              columns: ['act_id'],
              references: { table: 'acts', columns: ['id'] },
              onDelete: 'cascade',
            },
          ],
        },
        schemaColumnNames: [
          'act_id',
          'contact',
          'gig_id',
          'id',
          'link',
          'name',
          'position',
          'shares_backline',
          'stage_time',
        ],
        indexes: [
          { name: 'support_acts_act_id_idx_18c1a47a', columns: ['act_id'] },
          { name: 'support_acts_gig_id_idx_f99649af', columns: ['gig_id'] },
        ],
        summary:
          'Recreates table support_acts to apply schema changes: database/support_acts/column:act_id; database/support_acts/foreign-key:act_id->.acts(id)',
        postchecks: [
          {
            description: 'verify "act_id" nullability on "support_acts"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('support_acts') WHERE name = 'act_id' AND "notnull" = 1`,
            requiredColumn: { column: 'act_id', reason: 'nullValues' },
          },
          {
            description: 'verify foreign key (gig_id) → gigs(id) on "support_acts"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('support_acts') f WHERE f."table" = 'gigs' AND f.on_delete = 'CASCADE' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('gig_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify foreign key (act_id) → acts(id) on "support_acts"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_foreign_key_list('support_acts') f WHERE f."table" = 'acts' AND f.on_delete = 'CASCADE' AND f.on_update = 'NO ACTION' GROUP BY f.id HAVING COUNT(*) = 1 AND SUM(CASE WHEN (f."from", f."to") IN (('act_id', 'id')) THEN 1 ELSE 0 END) = 1)`,
          },
          {
            description: 'verify "support_acts" has exactly 2 foreign keys',
            sql: "SELECT (SELECT COUNT(DISTINCT id) FROM pragma_foreign_key_list('support_acts')) = 2",
          },
        ],
        operationClass: 'destructive',
      }),
      this.dropColumn({ table: 'support_acts', column: 'contact' }),
      this.dropColumn({ table: 'support_acts', column: 'link' }),
      this.dropColumn({ table: 'support_acts', column: 'name' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
