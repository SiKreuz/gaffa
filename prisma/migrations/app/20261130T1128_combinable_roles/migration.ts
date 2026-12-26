#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/6ef0a41df3dc39b5e1b99f5c9711485a609c2b17f53a7963a0ac052a0ddca43e/contract';
import startContract from '../../snapshots/6ef0a41df3dc39b5e1b99f5c9711485a609c2b17f53a7963a0ac052a0ddca43e/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/da93a12e23089efd7dcb84ad9c6b7c3ddf99a920960bc4dee54bade6da8b8d97/contract';
import endContract from '../../snapshots/da93a12e23089efd7dcb84ad9c6b7c3ddf99a920960bc4dee54bade6da8b8d97/contract.json' with { type: 'json' };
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
