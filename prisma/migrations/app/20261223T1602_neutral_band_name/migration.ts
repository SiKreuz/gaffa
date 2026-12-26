#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/3ec31b36e7c47e2225b6514ae2623642e42ad5a4db9043c70b9bed27f49047b8/contract';
import startContract from '../../snapshots/3ec31b36e7c47e2225b6514ae2623642e42ad5a4db9043c70b9bed27f49047b8/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/30bce6022ba35affbc94f686995c222e354b5d54b3e3ed79aac1116aa4cc8d86/contract';
import endContract from '../../snapshots/30bce6022ba35affbc94f686995c222e354b5d54b3e3ed79aac1116aa4cc8d86/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.recreateTable({
        tableName: 'settings',
        contractTable: {
          columns: [
            {
              name: 'answer_days',
              typeSql: 'INTEGER',
              codecRef: { codecId: 'sqlite/integer@1' },
              nullable: true,
            },
            {
              name: 'band_cut_percent',
              typeSql: 'REAL',
              default: { kind: 'literal', value: 0 },
              codecRef: { codecId: 'sqlite/real@1' },
              nullable: false,
            },
            {
              name: 'band_name',
              typeSql: 'TEXT',
              default: { kind: 'literal', value: 'Gaffa' },
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'brand_color',
              typeSql: 'TEXT',
              default: { kind: 'literal', value: '#933D83' },
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'diesel_price',
              typeSql: 'REAL',
              default: { kind: 'literal', value: 1.7 },
              codecRef: { codecId: 'sqlite/real@1' },
              nullable: false,
            },
            {
              name: 'discord_answer_reminder',
              typeSql: 'INTEGER',
              default: { kind: 'literal', value: true },
              codecRef: { codecId: 'sqlite/boolean@1' },
              nullable: false,
            },
            {
              name: 'discord_answer_reminder_days',
              typeSql: 'INTEGER',
              default: { kind: 'literal', value: '2' },
              codecRef: { codecId: 'sqlite/integer@1' },
              nullable: false,
            },
            {
              name: 'discord_locale',
              typeSql: 'TEXT',
              default: { kind: 'literal', value: 'de' },
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'discord_notice_cancelled',
              typeSql: 'INTEGER',
              default: { kind: 'literal', value: true },
              codecRef: { codecId: 'sqlite/boolean@1' },
              nullable: false,
            },
            {
              name: 'discord_notice_confirmed',
              typeSql: 'INTEGER',
              default: { kind: 'literal', value: true },
              codecRef: { codecId: 'sqlite/boolean@1' },
              nullable: false,
            },
            {
              name: 'discord_notice_declined',
              typeSql: 'INTEGER',
              default: { kind: 'literal', value: true },
              codecRef: { codecId: 'sqlite/boolean@1' },
              nullable: false,
            },
            {
              name: 'discord_post_time',
              typeSql: 'TEXT',
              default: { kind: 'literal', value: '10:00:00.000' },
              codecRef: { codecId: 'sqlite/time-temporal@1' },
              nullable: false,
            },
            {
              name: 'discord_reminder_days',
              typeSql: 'INTEGER',
              default: { kind: 'literal', value: '7' },
              codecRef: { codecId: 'sqlite/integer@1' },
              nullable: false,
            },
            {
              name: 'discord_request_ping',
              typeSql: 'INTEGER',
              default: { kind: 'literal', value: true },
              codecRef: { codecId: 'sqlite/boolean@1' },
              nullable: false,
            },
            {
              name: 'discord_webhook_url',
              typeSql: 'TEXT',
              default: { kind: 'literal', value: '' },
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'engineer_before_cut',
              typeSql: 'INTEGER',
              default: { kind: 'literal', value: false },
              codecRef: { codecId: 'sqlite/boolean@1' },
              nullable: false,
            },
            {
              name: 'engineer_minimum',
              typeSql: 'REAL',
              default: { kind: 'literal', value: 0 },
              codecRef: { codecId: 'sqlite/real@1' },
              nullable: false,
            },
            {
              name: 'home_address',
              typeSql: 'TEXT',
              default: { kind: 'literal', value: '' },
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'home_lat',
              typeSql: 'REAL',
              codecRef: { codecId: 'sqlite/real@1' },
              nullable: true,
            },
            {
              name: 'home_lon',
              typeSql: 'REAL',
              codecRef: { codecId: 'sqlite/real@1' },
              nullable: true,
            },
            {
              name: 'icon_file',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
            },
            {
              name: 'icon_version',
              typeSql: 'INTEGER',
              default: { kind: 'literal', value: '0' },
              codecRef: { codecId: 'sqlite/integer@1' },
              nullable: false,
            },
            {
              name: 'id',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: false,
            },
            {
              name: 'logo_file',
              typeSql: 'TEXT',
              codecRef: { codecId: 'sqlite/text@1' },
              nullable: true,
            },
            {
              name: 'logo_version',
              typeSql: 'INTEGER',
              default: { kind: 'literal', value: '0' },
              codecRef: { codecId: 'sqlite/integer@1' },
              nullable: false,
            },
            {
              name: 'petrol_price',
              typeSql: 'REAL',
              default: { kind: 'literal', value: 1.8 },
              codecRef: { codecId: 'sqlite/real@1' },
              nullable: false,
            },
          ],
          primaryKey: { columns: ['id'] },
          uniques: [],
          foreignKeys: [],
        },
        schemaColumnNames: [
          'answer_days',
          'band_cut_percent',
          'band_name',
          'brand_color',
          'diesel_price',
          'discord_answer_reminder',
          'discord_answer_reminder_days',
          'discord_locale',
          'discord_notice_cancelled',
          'discord_notice_confirmed',
          'discord_notice_declined',
          'discord_post_time',
          'discord_reminder_days',
          'discord_request_ping',
          'discord_webhook_url',
          'engineer_before_cut',
          'engineer_minimum',
          'home_address',
          'home_lat',
          'home_lon',
          'icon_file',
          'icon_version',
          'id',
          'logo_file',
          'logo_version',
          'petrol_price',
        ],
        indexes: [],
        summary:
          'Recreates table settings to apply schema changes: database/settings/column:band_name/default',
        postchecks: [
          {
            description: 'verify "band_name" default on "settings"',
            columnDefault: 'band_name',
          },
        ],
        operationClass: 'widening',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
