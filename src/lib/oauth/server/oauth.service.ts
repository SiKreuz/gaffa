import { oauthClientIdSchema, oauthGrantIdSchema, userIdSchema } from "#lib/ids.js";
import type { OAuthClientId, OAuthGrantId, UserId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { hashToken, newId, newToken, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";

import { accessLifetime, codeLifetime, refreshLifetime } from "../oauth";
import type { RegistrationInput } from "../oauth.schema";
import type { OAuthClient } from "../oauth.types";
import { toOAuthClient } from "./oauth.mapper";
import { pkceMatches } from "./pkce";

export type TokenSet = { accessToken: string; refreshToken: string; expiresIn: number };

export type AuthenticatedGrant = { grantId: OAuthGrantId; userId: UserId; clientId: OAuthClientId };

type CodeRequest = {
  clientId: OAuthClientId;
  userId: UserId;
  redirectUri: string;
  codeChallenge: string;
};

type ExchangeRequest = {
  clientId: OAuthClientId;
  code: string;
  redirectUri: string;
  codeVerifier: string;
};

type RefreshRequest = { clientId: OAuthClientId; refreshToken: string };

const lastUsedPrecision = 60 * 1000;

const retryWindow = 30 * 1000;

function millisecondsBetween(from: Temporal.Instant, to: Temporal.Instant): number {
  return to.epochMilliseconds - from.epochMilliseconds;
}

export function registerClient(db: Db, input: RegistrationInput): Promise<OAuthClient> {
  const id = newId(oauthClientIdSchema);
  return transaction(db, async (tx) => {
    const row = await tx.orm.OAuthClient.create({
      id,
      name: input.client_name ?? "",
      redirectUris: JSON.stringify(input.redirect_uris),
    });
    return toOAuthClient(row);
  });
}

export async function findClient(db: Reader, id: OAuthClientId): Promise<OAuthClient | undefined> {
  const row = await db.orm.OAuthClient.where({ id }).select("id", "name", "redirectUris").first();
  return row ? toOAuthClient(row) : undefined;
}

export function issueCode(db: Db, request: CodeRequest, at = now()): Promise<string> {
  const code = newToken();
  return transaction(db, async (tx) => {
    await tx.orm.OAuthCode.create({
      id: hashToken(code),
      ...request,
      expiresAt: at.add({ milliseconds: codeLifetime }),
    });
    return code;
  });
}

function freshTokens(at: Temporal.Instant) {
  const accessToken = `gaffa_at_${newToken()}`;
  const refreshToken = `gaffa_rt_${newToken()}`;
  return {
    tokens: { accessToken, refreshToken, expiresIn: accessLifetime / 1000 },
    stored: {
      accessHash: hashToken(accessToken),
      accessExpiresAt: at.add({ milliseconds: accessLifetime }),
      refreshHash: hashToken(refreshToken),
      refreshExpiresAt: at.add({ milliseconds: refreshLifetime }),
    },
  };
}

async function takeCode(tx: Tx, code: string) {
  const id = hashToken(code);
  const row = await tx.orm.OAuthCode.where({ id }).first();
  if (row) {
    await tx.orm.OAuthCode.where({ id }).deleteFirst();
  }
  return row;
}

async function startGrant(tx: Tx, clientId: OAuthClientId, userId: UserId, at: Temporal.Instant) {
  const { tokens, stored } = freshTokens(at);
  await tx.orm.OAuthGrant.create({
    id: newId(oauthGrantIdSchema),
    clientId,
    userId,
    createdAt: at,
    lastUsedAt: at,
    ...stored,
  });
  await tx.orm.OAuthClient.where({ id: clientId }).updateFirst({ lastUsedAt: at });
  return tokens;
}

export function exchangeCode(
  db: Db,
  request: ExchangeRequest,
  at = now(),
): Promise<TokenSet | "invalid_grant"> {
  return transaction(db, async (tx) => {
    const code = await takeCode(tx, request.code);
    if (
      !code ||
      code.clientId !== request.clientId ||
      code.redirectUri !== request.redirectUri ||
      Temporal.Instant.compare(at, code.expiresAt) >= 0 ||
      !pkceMatches(request.codeVerifier, code.codeChallenge)
    ) {
      return "invalid_grant";
    }
    return startGrant(tx, request.clientId, userIdSchema.parse(code.userId), at);
  });
}

async function revokeReplayed(tx: Tx, presented: string, at: Temporal.Instant): Promise<void> {
  const latest = await tx.orm.OAuthGrant.where({ spentRefreshHash: presented }).first();
  const refreshedAt = latest?.refreshedAt ?? null;
  if (refreshedAt !== null && millisecondsBetween(refreshedAt, at) < retryWindow) {
    return;
  }
  const older = await tx.orm.OAuthSpentToken.where({ id: presented }).first();
  const grantId = latest?.id ?? older?.grantId;
  if (grantId !== undefined) {
    await tx.orm.OAuthGrant.where({ id: grantId }).deleteFirst();
  }
}

export function refreshGrant(
  db: Db,
  { clientId, refreshToken }: RefreshRequest,
  at = now(),
): Promise<TokenSet | "invalid_grant"> {
  const presented = hashToken(refreshToken);
  return transaction(db, async (tx) => {
    const grant = await tx.orm.OAuthGrant.where({ refreshHash: presented }).first();
    if (!grant) {
      await revokeReplayed(tx, presented, at);
      return "invalid_grant";
    }
    if (grant.clientId !== clientId || Temporal.Instant.compare(at, grant.refreshExpiresAt) >= 0) {
      return "invalid_grant";
    }
    if (grant.spentRefreshHash !== null) {
      await tx.orm.OAuthSpentToken.create({ id: grant.spentRefreshHash, grantId: grant.id });
    }
    const { tokens, stored } = freshTokens(at);
    await tx.orm.OAuthGrant.where({ id: grant.id }).updateFirst({
      ...stored,
      spentRefreshHash: presented,
      refreshedAt: at,
      lastUsedAt: at,
    });
    return tokens;
  });
}

export async function revokeToken(db: Db, token: string): Promise<void> {
  const hash = hashToken(token);
  await transaction(db, async (tx) => {
    await tx.orm.OAuthGrant.where({ accessHash: hash }).deleteAll();
    await tx.orm.OAuthGrant.where({ refreshHash: hash }).deleteAll();
  });
}

export async function authenticateAccessToken(
  db: Db,
  token: string,
  at = now(),
): Promise<AuthenticatedGrant | undefined> {
  const grant = await db.orm.OAuthGrant.where({ accessHash: hashToken(token) }).first();
  if (!grant || Temporal.Instant.compare(at, grant.accessExpiresAt) >= 0) {
    return undefined;
  }
  if (grant.lastUsedAt === null || millisecondsBetween(grant.lastUsedAt, at) > lastUsedPrecision) {
    await transaction(db, (tx) =>
      tx.orm.OAuthGrant.where({ id: grant.id }).updateFirst({ lastUsedAt: at }),
    );
  }
  return {
    grantId: oauthGrantIdSchema.parse(grant.id),
    userId: userIdSchema.parse(grant.userId),
    clientId: oauthClientIdSchema.parse(grant.clientId),
  };
}
