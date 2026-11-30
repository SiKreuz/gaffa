import { oauthClientIdSchema, oauthGrantIdSchema, userIdSchema } from "#lib/ids.js";
import type { OAuthClientId, OAuthGrantId, UserId } from "#lib/ids.js";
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

export function issueCode(db: Db, request: CodeRequest, now = new Date()): Promise<string> {
  const code = newToken();
  return transaction(db, async (tx) => {
    await tx.orm.OAuthCode.create({
      id: hashToken(code),
      ...request,
      expiresAt: new Date(now.getTime() + codeLifetime),
    });
    return code;
  });
}

function freshTokens(now: Date) {
  const accessToken = `gaffa_at_${newToken()}`;
  const refreshToken = `gaffa_rt_${newToken()}`;
  return {
    tokens: { accessToken, refreshToken, expiresIn: accessLifetime / 1000 },
    stored: {
      accessHash: hashToken(accessToken),
      accessExpiresAt: new Date(now.getTime() + accessLifetime),
      refreshHash: hashToken(refreshToken),
      refreshExpiresAt: new Date(now.getTime() + refreshLifetime),
    },
  };
}

async function takeCode(tx: Tx, code: string) {
  const id = hashToken(code);
  const row = await tx.orm.OAuthCode.where({ id }).first();
  if (row) {
    await tx.orm.OAuthCode.where({ id }).delete();
  }
  return row;
}

async function startGrant(tx: Tx, clientId: OAuthClientId, userId: UserId, now: Date) {
  const { tokens, stored } = freshTokens(now);
  await tx.orm.OAuthGrant.create({
    id: newId(oauthGrantIdSchema),
    clientId,
    userId,
    createdAt: now,
    lastUsedAt: now,
    ...stored,
  });
  await tx.orm.OAuthClient.where({ id: clientId }).update({ lastUsedAt: now });
  return tokens;
}

export function exchangeCode(
  db: Db,
  request: ExchangeRequest,
  now = new Date(),
): Promise<TokenSet | "invalid_grant"> {
  return transaction(db, async (tx) => {
    const code = await takeCode(tx, request.code);
    if (
      !code ||
      code.clientId !== request.clientId ||
      code.redirectUri !== request.redirectUri ||
      now >= code.expiresAt ||
      !pkceMatches(request.codeVerifier, code.codeChallenge)
    ) {
      return "invalid_grant";
    }
    return startGrant(tx, request.clientId, userIdSchema.parse(code.userId), now);
  });
}

async function revokeReplayed(tx: Tx, presented: string, now: Date): Promise<void> {
  const spent = await tx.orm.OAuthGrant.where({ spentRefreshHash: presented }).first();
  const refreshedAt = spent?.refreshedAt ?? null;
  const retried = refreshedAt !== null && now.getTime() - refreshedAt.getTime() < retryWindow;
  if (spent && !retried) {
    await tx.orm.OAuthGrant.where({ id: spent.id }).delete();
  }
}

export function refreshGrant(
  db: Db,
  { clientId, refreshToken }: RefreshRequest,
  now = new Date(),
): Promise<TokenSet | "invalid_grant"> {
  const presented = hashToken(refreshToken);
  return transaction(db, async (tx) => {
    const grant = await tx.orm.OAuthGrant.where({ refreshHash: presented }).first();
    if (!grant) {
      await revokeReplayed(tx, presented, now);
      return "invalid_grant";
    }
    if (grant.clientId !== clientId || now >= grant.refreshExpiresAt) {
      return "invalid_grant";
    }
    const { tokens, stored } = freshTokens(now);
    await tx.orm.OAuthGrant.where({ id: grant.id }).update({
      ...stored,
      spentRefreshHash: presented,
      refreshedAt: now,
      lastUsedAt: now,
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
  now = new Date(),
): Promise<AuthenticatedGrant | undefined> {
  const grant = await db.orm.OAuthGrant.where({ accessHash: hashToken(token) }).first();
  if (!grant || now >= grant.accessExpiresAt) {
    return undefined;
  }
  if (grant.lastUsedAt === null || now.getTime() - grant.lastUsedAt.getTime() > lastUsedPrecision) {
    await transaction(db, (tx) =>
      tx.orm.OAuthGrant.where({ id: grant.id }).update({ lastUsedAt: now }),
    );
  }
  return {
    grantId: oauthGrantIdSchema.parse(grant.id),
    userId: userIdSchema.parse(grant.userId),
    clientId: oauthClientIdSchema.parse(grant.clientId),
  };
}
