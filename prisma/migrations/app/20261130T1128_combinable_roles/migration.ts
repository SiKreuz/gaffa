#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/4048db97be9b89bc5d8efdfbaba33ab29a97103ccac6b9a6fb3fcbc76f3fe804/contract';
import startContract from '../../snapshots/4048db97be9b89bc5d8efdfbaba33ab29a97103ccac6b9a6fb3fcbc76f3fe804/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/06156379c1ea8b7a41f1341acd65cf7fb4979e70cdbd0a557615338b03568226/contract';
import endContract from '../../snapshots/06156379c1ea8b7a41f1341acd65cf7fb4979e70cdbd0a557615338b03568226/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, dataTransform } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'users',
        column: {
          name: 'crew',
          typeSql: 'INTEGER',
          default: { kind: 'literal', value: false },
          codecRef: { codecId: 'sqlite/boolean@1' },
          nullable: false,
        },
      }),
      this.addColumn({
        table: 'users',
        column: {
          name: 'roles',
          typeSql: 'TEXT',
          default: { kind: 'literal', value: '[]' },
          codecRef: { codecId: 'sqlite/text@1' },
          nullable: false,
        },
      }),
      dataTransform({
        id: 'roles-from-single-role',
        label: 'Carry each single role over to the combinable roles',
        table: 'users',
        description: 'Crew becomes the crew flag, an editor gets logistics, booking and finance, an admin stays admin',
        run: () => `UPDATE "users" SET
          "crew" = CASE WHEN "role" = 'crew' THEN 1 ELSE 0 END,
          "roles" = CASE "role"
            WHEN 'editor' THEN '["logistics","booking","finance"]'
            WHEN 'admin' THEN '["admin"]'
            ELSE '[]'
          END`,
      }),
      this.dropColumn({ table: 'users', column: 'role' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
