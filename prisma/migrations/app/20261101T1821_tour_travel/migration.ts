#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/7e0c1d858ae7d2457d7a4525f7df55cdf3f3a44d91e48d5d0030c96e77bec57d/contract";
import endContract from "../../snapshots/7e0c1d858ae7d2457d7a4525f7df55cdf3f3a44d91e48d5d0030c96e77bec57d/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/bbeefe4c703cd857670a5a876250dc5e3fcb226d49663e489ef27bada3320a5f/contract";
import startContract from "../../snapshots/bbeefe4c703cd857670a5a876250dc5e3fcb226d49663e489ef27bada3320a5f/contract.json" with { type: "json" };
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
        table: "tour_cars",
        columns: [
          col("car_id", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
          col("tour_id", "TEXT", { notNull: true, codecRef: { codecId: "sqlite/text@1" } }),
        ],
        constraints: [
          primaryKey(["tour_id", "car_id"]),
          foreignKey(["tour_id"], "tours", ["id"], { onDelete: "cascade" }),
          foreignKey(["car_id"], "cars", ["id"], { onDelete: "cascade" }),
        ],
      }),
      this.addColumn({
        table: "gigs",
        column: {
          name: "own_travel",
          typeSql: "INTEGER",
          default: { kind: "literal", value: "0" },
          codecRef: { codecId: "sqlite/integer@1" },
          nullable: false,
        },
      }),
      this.addColumn({
        table: "tours",
        column: {
          name: "diesel_price",
          typeSql: "REAL",
          codecRef: { codecId: "sqlite/real@1" },
          nullable: true,
        },
      }),
      this.addColumn({
        table: "tours",
        column: {
          name: "people",
          typeSql: "INTEGER",
          codecRef: { codecId: "sqlite/integer@1" },
          nullable: true,
        },
      }),
      this.addColumn({
        table: "tours",
        column: {
          name: "petrol_price",
          typeSql: "REAL",
          codecRef: { codecId: "sqlite/real@1" },
          nullable: true,
        },
      }),
      this.createIndex({
        table: "tour_cars",
        index: "tour_cars_car_id_idx_4e7b9f04",
        columns: ["car_id"],
      }),
      this.createIndex({
        table: "tour_cars",
        index: "tour_cars_tour_id_idx_be575d54",
        columns: ["tour_id"],
      }),
      dataTransform({
        id: "seed-tour-travel",
        label: "Seed tour travel from its first stop",
        table: "tours",
        description: "Each tour takes the people and fuel prices of its first gig by date",
        run: () =>
          `WITH "first_stops" AS (SELECT "id", "tour_id", "people", "petrol_price", "diesel_price" FROM (SELECT *, ROW_NUMBER() OVER (PARTITION BY "tour_id" ORDER BY "date", "id") AS "position" FROM "gigs" WHERE "tour_id" IS NOT NULL) WHERE "position" = 1) UPDATE "tours" SET "people" = "first_stops"."people", "petrol_price" = "first_stops"."petrol_price", "diesel_price" = "first_stops"."diesel_price" FROM "first_stops" WHERE "first_stops"."tour_id" = "tours"."id"`,
      }),
      dataTransform({
        id: "seed-tour-cars",
        label: "Seed tour cars from its first stop",
        table: "tour_cars",
        description: "Each tour takes the cars of its first gig by date",
        run: () =>
          `INSERT INTO "tour_cars" ("tour_id", "car_id") WITH "first_stops" AS (SELECT "id", "tour_id", "people", "petrol_price", "diesel_price" FROM (SELECT *, ROW_NUMBER() OVER (PARTITION BY "tour_id" ORDER BY "date", "id") AS "position" FROM "gigs" WHERE "tour_id" IS NOT NULL) WHERE "position" = 1) SELECT "first_stops"."tour_id", "gig_cars"."car_id" FROM "first_stops" JOIN "gig_cars" ON "gig_cars"."gig_id" = "first_stops"."id"`,
      }),
      dataTransform({
        id: "mark-own-travel",
        label: "Mark tour stops whose travel differs from the tour",
        table: "gigs",
        description:
          "Stops with other cars, people or fuel prices than their tour keep them as an override",
        run: () =>
          `UPDATE "gigs" SET "own_travel" = 1 WHERE "tour_id" IS NOT NULL AND EXISTS (SELECT 1 FROM "tours" WHERE "tours"."id" = "gigs"."tour_id" AND ("tours"."people" IS NOT "gigs"."people" OR "tours"."petrol_price" IS NOT "gigs"."petrol_price" OR "tours"."diesel_price" IS NOT "gigs"."diesel_price" OR EXISTS (SELECT 1 FROM "gig_cars" WHERE "gig_cars"."gig_id" = "gigs"."id" AND NOT EXISTS (SELECT 1 FROM "tour_cars" WHERE "tour_cars"."tour_id" = "gigs"."tour_id" AND "tour_cars"."car_id" = "gig_cars"."car_id")) OR EXISTS (SELECT 1 FROM "tour_cars" WHERE "tour_cars"."tour_id" = "gigs"."tour_id" AND NOT EXISTS (SELECT 1 FROM "gig_cars" WHERE "gig_cars"."gig_id" = "gigs"."id" AND "gig_cars"."car_id" = "tour_cars"."car_id"))))`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
