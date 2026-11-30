import type { OAuthClientId } from "#lib/ids.js";
import type { Reader } from "#lib/server/db.js";

import { mcpResource } from "../metadata";
import { redirectMatches } from "../oauth";
import { authorizeClientSchema, authorizeRequestSchema } from "../oauth.schema";
import type { OAuthClient } from "../oauth.types";
import { findClient } from "./oauth.service";

export type AuthorizeRequest = {
  clientId: OAuthClientId;
  redirectUri: string;
  codeChallenge: string;
  state: string | undefined;
};

type Outcome =
  | { kind: "badClient" }
  | { kind: "redirect"; location: string }
  | { kind: "consent"; client: OAuthClient; request: AuthorizeRequest };

export function redirectWith(
  redirectUri: string,
  origin: string,
  params: Record<string, string | undefined>,
): string {
  const url = new URL(redirectUri);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      url.searchParams.set(key, value);
    }
  }
  url.searchParams.set("iss", origin);
  return url.href;
}

async function knownClient(db: Reader, params: Record<string, string>) {
  const parsed = authorizeClientSchema.safeParse(params);
  if (!parsed.success) {
    return;
  }
  const client = await findClient(db, parsed.data.client_id);
  if (!client || !redirectMatches(client.redirectUris, parsed.data.redirect_uri)) {
    return;
  }
  return { client, redirectUri: parsed.data.redirect_uri };
}

export async function checkAuthorize(
  db: Reader,
  params: Record<string, string>,
  origin: string,
): Promise<Outcome> {
  const known = await knownClient(db, params);
  if (!known) {
    return { kind: "badClient" };
  }
  const { client, redirectUri } = known;
  const { state } = params;
  const parsed = authorizeRequestSchema.safeParse(params);
  if (!parsed.success) {
    return {
      kind: "redirect",
      location: redirectWith(redirectUri, origin, { error: "invalid_request", state }),
    };
  }
  const { resource, code_challenge: codeChallenge } = parsed.data;
  if (resource !== undefined && resource !== mcpResource(origin)) {
    return {
      kind: "redirect",
      location: redirectWith(redirectUri, origin, { error: "invalid_target", state }),
    };
  }
  return {
    kind: "consent",
    client,
    request: { clientId: client.id, redirectUri, codeChallenge, state: parsed.data.state },
  };
}
