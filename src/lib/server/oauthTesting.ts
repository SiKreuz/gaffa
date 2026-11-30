import { assert } from "vitest";

import type { UserId } from "#lib/ids.js";
import { exchangeCode, issueCode, registerClient } from "#lib/oauth/server/oauth.service.js";

import type { Db } from "./db";

export const pkce = {
  verifier: "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk",
  challenge: "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
};

export const claudeRedirect = "https://claude.ai/api/mcp/auth_callback";

export const loopbackRedirect = "http://localhost:4567/callback";

type Connect = { redirectUri?: string; now?: Date; name?: string };

export async function authorizedCode(db: Db, userId: UserId, options: Connect = {}) {
  const { redirectUri = loopbackRedirect, now = new Date(), name } = options;
  const client = await registerClient(db, { redirect_uris: [redirectUri], client_name: name });
  const code = await issueCode(
    db,
    { clientId: client.id, userId, redirectUri, codeChallenge: pkce.challenge },
    now,
  );
  return { client, code, redirectUri };
}

export async function connectedClient(db: Db, userId: UserId, options: Connect = {}) {
  const { client, code, redirectUri } = await authorizedCode(db, userId, options);
  const tokens = await exchangeCode(
    db,
    { clientId: client.id, code, redirectUri, codeVerifier: pkce.verifier },
    options.now,
  );
  assert(tokens !== "invalid_grant");
  return { client, tokens };
}
