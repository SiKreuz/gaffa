#!/usr/bin/env -S bun
import type { Contract as Start } from '../../snapshots/30bce6022ba35affbc94f686995c222e354b5d54b3e3ed79aac1116aa4cc8d86/contract';
import startContract from '../../snapshots/30bce6022ba35affbc94f686995c222e354b5d54b3e3ed79aac1116aa4cc8d86/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/b596b373ecd62fe9d390f5488b88a1e7932577a5889d54af51ea8eedcd5a6d30/contract';
import endContract from '../../snapshots/b596b373ecd62fe9d390f5488b88a1e7932577a5889d54af51ea8eedcd5a6d30/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, foreignKey, primaryKey } from '@prisma/orm-sqlite/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: 'oauth_spent_tokens',
        columns: [
          col('grant_id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('id', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          foreignKey(['grant_id'], 'oauth_grants', ['id'], { onDelete: 'cascade' }),
        ],
      }),
      this.createIndex({
        table: 'oauth_spent_tokens',
        index: 'oauth_spent_tokens_grant_id_idx_9ec986d5',
        columns: ['grant_id'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
