#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/d2d1add7f70eeb85f246a683c254f29e72488eda184d0f55d80317ab918111bb/contract';
import startContract from '../../snapshots/d2d1add7f70eeb85f246a683c254f29e72488eda184d0f55d80317ab918111bb/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/da9eea3cea1fbe85cbf75f1615bdc987f1c702283ab0a17e5068336af29f2d0d/contract';
import endContract from '../../snapshots/da9eea3cea1fbe85cbf75f1615bdc987f1c702283ab0a17e5068336af29f2d0d/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        table: 'gigs',
        column: {
          name: 'open_until',
          typeSql: 'TEXT',
          codecRef: { codecId: 'sqlite/text@1' },
          nullable: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
