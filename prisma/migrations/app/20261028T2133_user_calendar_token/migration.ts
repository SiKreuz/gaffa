#!/usr/bin/env -S bun
import type { Contract as End } from "../../snapshots/0e06a9cbaaba41f8c74286f822a3b39efadece7095ebfb8284d6d4aecc521b63/contract";
import endContract from "../../snapshots/0e06a9cbaaba41f8c74286f822a3b39efadece7095ebfb8284d6d4aecc521b63/contract.json" with { type: "json" };
import type { Contract as Start } from "../../snapshots/30e11bd7cac3c5efa0c672ecc69e9121f9de1191fc4dccc15082615bbb2f8560/contract";
import startContract from "../../snapshots/30e11bd7cac3c5efa0c672ecc69e9121f9de1191fc4dccc15082615bbb2f8560/contract.json" with { type: "json" };
import { Migration, MigrationCLI, sql } from "@prisma/orm-sqlite/migration";

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.recreateTable({
        tableName: "users",
        contractTable: {
          columns: [
            {
              name: "active",
              typeSql: "INTEGER",
              default: { kind: "literal", value: "1" },
              codecRef: { codecId: "sqlite/integer@1" },
              nullable: false,
            },
            {
              name: "calendar_token",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/text@1" },
              nullable: true,
            },
            {
              name: "created_at",
              typeSql: "TEXT",
              default: { kind: "function", expression: sql`now()` },
              codecRef: { codecId: "sqlite/datetime@1" },
              nullable: false,
            },
            {
              name: "email",
              typeSql: "TEXT",
              default: { kind: "literal", value: "" },
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
            {
              name: "id",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
            {
              name: "last_login_at",
              typeSql: "TEXT",
              default: { kind: "function", expression: sql`now()` },
              codecRef: { codecId: "sqlite/datetime@1" },
              nullable: false,
            },
            {
              name: "name",
              typeSql: "TEXT",
              default: { kind: "literal", value: "" },
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
            {
              name: "role",
              typeSql: "TEXT",
              default: { kind: "literal", value: "viewer" },
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
            {
              name: "subject",
              typeSql: "TEXT",
              codecRef: { codecId: "sqlite/text@1" },
              nullable: false,
            },
          ],
          primaryKey: { columns: ["id"] },
          uniques: [{ columns: ["subject"] }, { columns: ["calendar_token"] }],
          foreignKeys: [],
        },
        schemaColumnNames: [
          "active",
          "created_at",
          "email",
          "id",
          "last_login_at",
          "name",
          "role",
          "subject",
        ],
        indexes: [],
        summary:
          "Recreates table users to apply schema changes: database/users/unique:calendar_token; database/users/column:calendar_token",
        postchecks: [
          {
            description: 'verify "calendar_token" nullability on "users"',
            sql: `SELECT COUNT(*) > 0 FROM pragma_table_info('users') WHERE name = 'calendar_token' AND "notnull" = 0`,
          },
          {
            description: 'verify unique constraint (subject) on "users"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_index_list('users') l WHERE l."unique" = 1 AND (SELECT COUNT(*) FROM pragma_index_info(l.name)) = 1 AND (SELECT COUNT(*) FROM pragma_index_info(l.name) WHERE name IN ('subject')) = 1)`,
          },
          {
            description: 'verify unique constraint (calendar_token) on "users"',
            sql: `SELECT EXISTS (SELECT 1 FROM pragma_index_list('users') l WHERE l."unique" = 1 AND (SELECT COUNT(*) FROM pragma_index_info(l.name)) = 1 AND (SELECT COUNT(*) FROM pragma_index_info(l.name) WHERE name IN ('calendar_token')) = 1)`,
          },
          {
            description: 'verify "users" has no unique constraint besides the expected ones',
            sql: "SELECT NOT EXISTS (SELECT 1 FROM pragma_index_list('users') l WHERE l.origin = 'u' AND NOT (((SELECT COUNT(*) FROM pragma_index_info(l.name)) = 1 AND (SELECT COUNT(*) FROM pragma_index_info(l.name) WHERE name IN ('subject')) = 1) OR ((SELECT COUNT(*) FROM pragma_index_info(l.name)) = 1 AND (SELECT COUNT(*) FROM pragma_index_info(l.name) WHERE name IN ('calendar_token')) = 1)))",
          },
        ],
        operationClass: "widening",
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
