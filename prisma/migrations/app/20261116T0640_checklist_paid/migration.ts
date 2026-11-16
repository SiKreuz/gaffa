#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/800a0c736db1a66f81880f4c64933d9e8a966156a0fd78fe94f3f90b381b2fd2/contract';
import startContract from '../../snapshots/800a0c736db1a66f81880f4c64933d9e8a966156a0fd78fe94f3f90b381b2fd2/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/a866dacab0d08ba6ecd5265e217477493dbbb4b1964d128651c021d0215e57ff/contract';
import endContract from '../../snapshots/a866dacab0d08ba6ecd5265e217477493dbbb4b1964d128651c021d0215e57ff/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, dataTransform } from '@prisma/orm-sqlite/migration';

const uuidV7 = `lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-7' || substr(hex(randomblob(2)), 2) || '-' || substr('89ab', 1 + abs(random()) % 4, 1) || substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6)))`;

const after = (table: string, scope: string) =>
  `(SELECT "invoice"."position" FROM "${table}" AS "invoice" WHERE "invoice"."check_kind" = 'invoice'${scope} LIMIT 1)`;


export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      dataTransform({
        id: 'template-make-room-for-paid',
        label: 'Move template items after the invoice down by one',
        table: 'checklist_template_items',
        description: 'Make room for the paid item right after the invoice item',
        run: () =>
          `UPDATE "checklist_template_items" SET "position" = "position" + 1 WHERE "position" > ${after('checklist_template_items', '')}`,
      }),
      dataTransform({
        id: 'template-add-paid',
        label: 'Add the paid item to the checklist template',
        table: 'checklist_template_items',
        description: 'Insert "Zahlungseingang prüfen" after the invoice item, or at the end',
        run: () =>
          `INSERT INTO "checklist_template_items" ("id", "position", "label", "due_offset_days", "check_kind") SELECT '019a3f00-0000-7000-8000-00000000000a', COALESCE(${after('checklist_template_items', '')} + 1, (SELECT COALESCE(MAX("position") + 1, 0) FROM "checklist_template_items")), 'Zahlungseingang prüfen', 30, 'paid'`,
      }),
      dataTransform({
        id: 'gigs-make-room-for-paid',
        label: 'Move gig checklist items after the invoice down by one',
        table: 'checklist_items',
        description: 'Make room for the paid item right after each invoice item',
        run: () =>
          `UPDATE "checklist_items" SET "position" = "position" + 1 WHERE "position" > ${after('checklist_items', ' AND "invoice"."gig_id" = "checklist_items"."gig_id"')}`,
      }),
      dataTransform({
        id: 'gigs-add-paid',
        label: 'Add the paid item to every gig checklist that has an invoice item',
        table: 'checklist_items',
        description: 'Insert "Zahlungseingang prüfen" right after each invoice item',
        run: () =>
          `INSERT INTO "checklist_items" ("id", "gig_id", "position", "label", "due_offset_days", "check_kind") SELECT ${uuidV7}, "gig_id", "position" + 1, 'Zahlungseingang prüfen', 30, 'paid' FROM "checklist_items" WHERE "check_kind" = 'invoice'`,
      }),
      dataTransform({
        id: 'gigs-reset-impossible-payment-status',
        label: 'Reset payment states the deal type does not allow',
        table: 'gigs',
        description: 'Rentals are only open or paid; hat and unpaid gigs have no payment',
        run: () =>
          `UPDATE "gigs" SET "invoice_status" = 'open' WHERE ("deal_type" = 'venueRental' AND "invoice_status" = 'invoiced') OR ("deal_type" IN ('donation', 'unpaid') AND "invoice_status" <> 'open')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
