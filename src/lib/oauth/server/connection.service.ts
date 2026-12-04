import type { OAuthGrantId, UserId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";

import { refreshLifetime } from "../oauth";
import type { Connection } from "../oauth.types";
import { toConnection } from "./oauth.mapper";

const unusedClientLifetime = 24 * 60 * 60 * 1000;

export async function listConnections(db: Reader, userId: UserId): Promise<Connection[]> {
  const rows = await db.orm.OAuthGrant.where({ userId })
    .include("client", (client) => client.select("name"))
    .orderBy((grant) => grant.createdAt.desc())
    .all();
  return rows.map((row) => toConnection(row, row.client?.name ?? ""));
}

export async function disconnect(db: Db, userId: UserId, id: OAuthGrantId): Promise<void> {
  await transaction(db, async (tx) => {
    await tx.orm.OAuthGrant.where({ id, userId }).deleteAll();
  });
}

export async function endConnectionsOf(tx: Tx, userId: UserId): Promise<void> {
  await tx.orm.OAuthCode.where({ userId }).deleteAll();
  await tx.orm.OAuthGrant.where({ userId }).deleteAll();
}

export async function pruneOAuth(db: Db, at = now()): Promise<void> {
  const unusedSince = at.subtract({ milliseconds: unusedClientLifetime });
  const longUnused = at.subtract({ milliseconds: refreshLifetime });
  await transaction(db, async (tx) => {
    await tx.orm.OAuthCode.where((code) => code.expiresAt.lte(at)).deleteAll();
    await tx.orm.OAuthGrant.where((grant) => grant.refreshExpiresAt.lte(at)).deleteAll();
    await tx.orm.OAuthClient.where({ lastUsedAt: null })
      .where((client) => client.createdAt.lte(unusedSince))
      .deleteAll();
    await tx.orm.OAuthClient.where((client) => client.lastUsedAt.lte(longUnused))
      .where((client) => client.grants.none())
      .deleteAll();
  });
}
