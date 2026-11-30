#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/0b01fa22ec4dfcd7a00aa22fe61af256ab015db6cbe82f2a660fe0681234767f/contract';
import startContract from '../../snapshots/0b01fa22ec4dfcd7a00aa22fe61af256ab015db6cbe82f2a660fe0681234767f/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/cc1390ed421823884603c1dce32695aaee7122a39029fa008715d689c726a447/contract';
import endContract from '../../snapshots/cc1390ed421823884603c1dce32695aaee7122a39029fa008715d689c726a447/contract.json' with { type: 'json' };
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
