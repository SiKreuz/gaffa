#!/usr/bin/env -S bun
import type { Contract as End } from '../../snapshots/f71213e1345098c8b0cec4b092eb186ac088d49ade175bbcf84420360f6f21f5/contract';
import endContract from '../../snapshots/f71213e1345098c8b0cec4b092eb186ac088d49ade175bbcf84420360f6f21f5/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/85fe66a4eabd3c1bef7f17c807eabc1d495a6b38dfabf509f49294e844e0be42/contract';
import startContract from '../../snapshots/85fe66a4eabd3c1bef7f17c807eabc1d495a6b38dfabf509f49294e844e0be42/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  dataTransform,
  foreignKey,
  lit,
  primaryKey,
  unique,
} from '@prisma/orm-sqlite/migration';

const uuidV7 = `lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-7' || substr(hex(randomblob(2)), 2) || '-' || substr('89ab', 1 + abs(random()) % 4, 1) || substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6)))`;

const knownType = `CASE WHEN "accommodation_type" IN ('hotel', 'guesthouse', 'private', 'promoter') THEN "accommodation_type" END`;

const hasAccommodation = `(${knownType} IS NOT NULL OR "accommodation_name" <> '' OR "accommodation_address" <> '' OR "accommodation_link" <> '' OR "accommodation_notes" <> '' OR "check_in" <> '' OR "beds" IS NOT NULL OR "breakfast" = 1 OR "accommodation_paid" = 1)`;

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: 'lodging_guests',
        columns: [
          col('gig_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('lodging_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('user_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
        ],
        constraints: [
          primaryKey(['lodging_id', 'user_id']),
          unique(['gig_id', 'user_id']),
          foreignKey(['lodging_id'], 'lodgings', ['id'], { onDelete: 'cascade' }),
          foreignKey(['user_id'], 'users', ['id'], { onDelete: 'cascade' }),
        ],
      }),
      this.createTable({
        table: 'lodgings',
        columns: [
          col('address', 'TEXT', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'sqlite/text@1' },
          }),
          col('beds', 'INTEGER', { codecRef: { codecId: 'sqlite/integer@1' } }),
          col('breakfast', 'INTEGER', {
            notNull: true,
            default: lit('0'),
            codecRef: { codecId: 'sqlite/integer@1' },
          }),
          col('check_in', 'TEXT', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'sqlite/text@1' },
          }),
          col('contact', 'TEXT', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'sqlite/text@1' },
          }),
          col('gig_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('link', 'TEXT', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'sqlite/text@1' },
          }),
          col('name', 'TEXT', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'sqlite/text@1' },
          }),
          col('notes', 'TEXT', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'sqlite/text@1' },
          }),
          col('paid', 'INTEGER', {
            notNull: true,
            default: lit('0'),
            codecRef: { codecId: 'sqlite/integer@1' },
          }),
          col('position', 'INTEGER', { notNull: true, codecRef: { codecId: 'sqlite/integer@1' } }),
          col('type', 'TEXT', { codecRef: { codecId: 'sqlite/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          foreignKey(['gig_id'], 'gigs', ['id'], { onDelete: 'cascade' }),
        ],
      }),
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'accommodation_not_needed',
          typeSql: 'INTEGER',
          default: { kind: 'literal', value: '0' },
          codecRef: { codecId: 'sqlite/integer@1' },
          nullable: false,
        },
      }),
      this.createIndex({
        table: 'lodging_guests',
        index: 'lodging_guests_lodging_id_idx_f52a4b48',
        columns: ['lodging_id'],
      }),
      this.createIndex({
        table: 'lodging_guests',
        index: 'lodging_guests_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        table: 'lodgings',
        index: 'lodgings_gig_id_idx_f99649af',
        columns: ['gig_id'],
      }),
      dataTransform({
        id: 'gigs-accommodation-to-lodging',
        label: 'Move each gig accommodation into its first sleeping spot',
        table: 'lodgings',
        description: 'One lodging row per gig whose accommodation has a type or any detail',
        run: () =>
          `INSERT INTO "lodgings" ("id", "gig_id", "position", "type", "name", "address", "link", "beds", "check_in", "breakfast", "paid", "notes") SELECT ${uuidV7}, "id", 0, ${knownType}, "accommodation_name", "accommodation_address", "accommodation_link", "beds", "check_in", "breakfast", "accommodation_paid", "accommodation_notes" FROM "gigs" WHERE ${hasAccommodation}`,
      }),
      dataTransform({
        id: 'lodging-guests-from-rsvps',
        label: 'Put every member who said yes into the migrated sleeping spot',
        table: 'lodging_guests',
        description: 'Old gigs had one place for everybody; not needed gigs get no guests',
        run: () =>
          `INSERT INTO "lodging_guests" ("lodging_id", "gig_id", "user_id") SELECT "lodgings"."id", "lodgings"."gig_id", "gig_rsvps"."user_id" FROM "lodgings" JOIN "gigs" ON "gigs"."id" = "lodgings"."gig_id" JOIN "gig_rsvps" ON "gig_rsvps"."gig_id" = "lodgings"."gig_id" JOIN "users" ON "users"."id" = "gig_rsvps"."user_id" WHERE "gig_rsvps"."answer" = 'yes' AND "users"."deleted_at" IS NULL AND "gigs"."accommodation_type" IS NOT 'none'`,
      }),
      dataTransform({
        id: 'gigs-accommodation-not-needed',
        label: 'Mark gigs whose accommodation was "not needed"',
        table: 'gigs',
        description: 'accommodation_type "none" becomes accommodation_not_needed = 1; its details stay as a spot',
        run: () =>
          `UPDATE "gigs" SET "accommodation_not_needed" = 1 WHERE "accommodation_type" = 'none'`,
      }),
      this.dropColumn({ table: 'gigs', column: 'accommodation_address' }),
      this.dropColumn({ table: 'gigs', column: 'accommodation_link' }),
      this.dropColumn({ table: 'gigs', column: 'accommodation_name' }),
      this.dropColumn({ table: 'gigs', column: 'accommodation_notes' }),
      this.dropColumn({ table: 'gigs', column: 'accommodation_paid' }),
      this.dropColumn({ table: 'gigs', column: 'accommodation_type' }),
      this.dropColumn({ table: 'gigs', column: 'beds' }),
      this.dropColumn({ table: 'gigs', column: 'breakfast' }),
      this.dropColumn({ table: 'gigs', column: 'check_in' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
