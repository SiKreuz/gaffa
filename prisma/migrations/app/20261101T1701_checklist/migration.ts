#!/usr/bin/env -S bun
import type { Contract as Start } from "../../snapshots/fa505b3d27ada679792b8c921f9a743ea8d2f44ca44bafdbd62abbce6516f642/contract";
import startContract from "../../snapshots/fa505b3d27ada679792b8c921f9a743ea8d2f44ca44bafdbd62abbce6516f642/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/49eee3b7f8702f2c6763c309bb088e2fd494c9c6108d030eb4f6d186a15d83e7/contract";
import endContract from "../../snapshots/49eee3b7f8702f2c6763c309bb088e2fd494c9c6108d030eb4f6d186a15d83e7/contract.json" with { type: "json" };
import {
  Migration,
  MigrationCLI,
  col,
  dataTransform,
  foreignKey,
  primaryKey,
} from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: "checklist_items",
        columns: [
          col("check_kind", "TEXT", { codecRef: { codecId: "sqlite/text@1" } }),
          col("done_at", "TEXT", { codecRef: { codecId: "sqlite/datetime@1" } }),
          col("done_by_id", "TEXT", { codecRef: { codecId: "sqlite/text@1" } }),
          col("due_offset_days", "INTEGER", { codecRef: { codecId: "sqlite/integer@1" } }),
          col("gig_id", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("id", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("label", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("position", "INTEGER", { notNull: true, codecRef: { codecId: "sqlite/integer@1" } }),
        ],
        constraints: [
          primaryKey(["id"]),
          foreignKey(["gig_id"], "gigs", ["id"], { onDelete: "cascade" }),
          foreignKey(["done_by_id"], "users", ["id"], { onDelete: "setNull" }),
        ],
      }),
      this.createTable({
        table: "checklist_template_items",
        columns: [
          col("check_kind", "TEXT", { codecRef: { codecId: "sqlite/text@1" } }),
          col("due_offset_days", "INTEGER", { codecRef: { codecId: "sqlite/integer@1" } }),
          col("id", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("label", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("position", "INTEGER", { notNull: true, codecRef: { codecId: "sqlite/integer@1" } }),
        ],
        constraints: [primaryKey(["id"])],
      }),
      this.createIndex({
        table: "checklist_items",
        index: "checklist_items_done_by_id_idx_5d18767d",
        columns: ["done_by_id"],
      }),
      this.createIndex({
        table: "checklist_items",
        index: "checklist_items_gig_id_idx_f99649af",
        columns: ["gig_id"],
      }),
      dataTransform({
        id: "seed-checklist-template",
        label: "Seed the default checklist template",
        table: "checklist_template_items",
        description: "Insert the default checklist template items",
        run: () =>
          `INSERT INTO "checklist_template_items" ("id", "position", "label", "due_offset_days", "check_kind") VALUES
            ('019a3f00-0000-7000-8000-000000000000', 0, 'Konditionen klären', -84, 'deal'),
            ('019a3f00-0000-7000-8000-000000000001', 1, 'Tontechnik festlegen', -28, 'soundEngineer'),
            ('019a3f00-0000-7000-8000-000000000002', 2, 'Zeitplan festlegen', -28, 'times'),
            ('019a3f00-0000-7000-8000-000000000003', 3, 'Übernachtung klären', -28, 'accommodation'),
            ('019a3f00-0000-7000-8000-000000000004', 4, 'Anfahrt planen', -28, 'travel'),
            ('019a3f00-0000-7000-8000-000000000005', 5, 'Haustechnik-Kontakt holen', -14, 'houseContact'),
            ('019a3f00-0000-7000-8000-000000000006', 6, 'Setlist festlegen', -7, 'setlist'),
            ('019a3f00-0000-7000-8000-000000000007', 7, 'Rechnung stellen', 1, 'invoice'),
            ('019a3f00-0000-7000-8000-000000000008', 8, 'Saalmiete bezahlen', 7, 'rentPaid'),
            ('019a3f00-0000-7000-8000-000000000009', 9, 'GEMA melden', 7, 'gema')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
