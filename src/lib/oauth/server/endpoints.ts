import { now } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";

import { registrationInputSchema, revokeRequestSchema, tokenRequestSchema } from "../oauth.schema";
import type { TokenRequest } from "../oauth.schema";
import { exchangeCode, refreshGrant, registerClient, revokeToken } from "./oauth.service";

const maxBodyBytes = 64 * 1024;

const noStore = { "cache-control": "no-store" };

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: noStore });
}

function oauthError(error: string, status = 400): Response {
  return json({ error }, status);
}

async function boundedText(request: Request): Promise<string | undefined> {
  const text = await request.text();
  return new TextEncoder().encode(text).length > maxBodyBytes ? undefined : text;
}

function parsedJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export async function register(db: Db, request: Request): Promise<Response> {
  const text = await boundedText(request);
  if (text === undefined) {
    return oauthError("invalid_client_metadata", 413);
  }
  const parsed = registrationInputSchema.safeParse(parsedJson(text));
  if (!parsed.success) {
    const redirect = parsed.error.issues.some(({ path }) => path[0] === "redirect_uris");
    return oauthError(redirect ? "invalid_redirect_uri" : "invalid_client_metadata");
  }
  const client = await registerClient(db, parsed.data);
  return json(
    {
      client_id: client.id,
      client_name: client.name,
      redirect_uris: client.redirectUris,
      client_id_issued_at: Math.floor(now().epochMilliseconds / 1000),
      token_endpoint_auth_method: "none",
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
    },
    201,
  );
}

async function formFields(request: Request): Promise<Record<string, string> | undefined> {
  const text = await boundedText(request);
  return text === undefined ? undefined : Object.fromEntries(new URLSearchParams(text));
}

function grant(db: Db, request: TokenRequest) {
  if (request.grant_type === "authorization_code") {
    return exchangeCode(db, {
      clientId: request.client_id,
      code: request.code,
      redirectUri: request.redirect_uri,
      codeVerifier: request.code_verifier,
    });
  }
  return refreshGrant(db, { clientId: request.client_id, refreshToken: request.refresh_token });
}

const grantTypes = new Set(["authorization_code", "refresh_token"]);

export async function token(db: Db, request: Request): Promise<Response> {
  const fields = await formFields(request);
  if (fields === undefined) {
    return oauthError("invalid_request", 413);
  }
  if (!grantTypes.has(fields.grant_type ?? "")) {
    return oauthError("unsupported_grant_type");
  }
  const parsed = tokenRequestSchema.safeParse(fields);
  if (!parsed.success) {
    return oauthError("invalid_request");
  }
  const tokens = await grant(db, parsed.data);
  if (tokens === "invalid_grant") {
    return oauthError("invalid_grant");
  }
  return json({
    access_token: tokens.accessToken,
    token_type: "Bearer",
    expires_in: tokens.expiresIn,
    refresh_token: tokens.refreshToken,
  });
}

export async function revoke(db: Db, request: Request): Promise<Response> {
  const parsed = revokeRequestSchema.safeParse(await formFields(request));
  if (parsed.success) {
    await revokeToken(db, parsed.data.token);
  }
  return new Response(null, { status: 200, headers: noStore });
}
