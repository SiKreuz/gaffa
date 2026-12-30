import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";
import { z } from "zod";

import { oauthClientIdSchema } from "#lib/ids.js";
import type { UserId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { claudeRedirect, pkce } from "#lib/server/oauthTesting.js";
import { test } from "#lib/server/testing.js";

import { register, revoke, token } from "./endpoints";
import { authenticateAccessToken, issueCode } from "./oauth.service";

const { verifier, challenge } = pkce;
const redirectUri = claudeRedirect;
const base = "https://gaffa.example";

const registeredSchema = z.object({ client_id: z.string(), redirect_uris: z.array(z.string()) });
const tokensSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  token_type: z.literal("Bearer"),
  expires_in: z.number(),
});
const errorSchema = z.object({ error: z.string() });

function jsonPost(body: unknown): Request {
  return new Request(`${base}/oauth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

function formPost(path: string, fields: Record<string, string>): Request {
  return new Request(`${base}${path}`, { method: "POST", body: new URLSearchParams(fields) });
}

async function registered(db: Db) {
  const response = await register(db, jsonPost({ redirect_uris: [redirectUri] }));
  return registeredSchema.parse(await response.json());
}

async function codeFor(db: Db, userId: UserId) {
  const { client_id } = await registered(db);
  const code = await issueCode(db, {
    clientId: oauthClientIdSchema.parse(client_id),
    userId,
    redirectUri,
    codeChallenge: challenge,
  });
  return { client_id, code };
}

describe("register", () => {
  test("registers a public client", async ({ db }) => {
    const name = faker.company.name();

    const response = await register(
      db,
      jsonPost({ redirect_uris: [redirectUri], client_name: name }),
    );
    const body: unknown = await response.json();

    expect(response.status).toBe(201);
    expect(body).toMatchObject({
      client_name: name,
      redirect_uris: [redirectUri],
      token_endpoint_auth_method: "none",
    });
  });

  test.for([
    { name: "an http redirect", body: { redirect_uris: ["http://evil.example/cb"] } },
    { name: "a redirect outside Claude", body: { redirect_uris: ["https://evil.example/cb"] } },
    { name: "no redirect", body: { redirect_uris: [] } },
    { name: "no JSON object", body: "nonsense" },
  ])("refuses $name", async ({ body }, { db }) => {
    const response = await register(db, jsonPost(body));
    const error = errorSchema.parse(await response.json());

    expect(response.status).toBe(400);
    expect(error.error).toMatch(/^invalid_/u);
  });

  test("refuses an oversized body", async ({ db }) => {
    const response = await register(
      db,
      jsonPost({ redirect_uris: [redirectUri], client_name: "x".repeat(70_000) }),
    );

    expect(response.status).toBe(413);
  });
});

function exchange(clientId: string, code: string, codeVerifier = verifier) {
  return formPost("/oauth/token", {
    grant_type: "authorization_code",
    client_id: clientId,
    code,
    redirect_uri: redirectUri,
    code_verifier: codeVerifier,
  });
}

describe("token", () => {
  test("hands out bearer tokens for a valid code", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { client_id, code } = await codeFor(db, user.id);

    const response = await token(db, exchange(client_id, code));
    const tokens = tokensSchema.parse(await response.json());

    expect(response.headers.get("cache-control")).toBe("no-store");
    expect((await authenticateAccessToken(db, tokens.access_token))?.userId).toBe(user.id);
  });

  test("answers a wrong verifier with invalid_grant", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { client_id, code } = await codeFor(db, user.id);

    const response = await token(db, exchange(client_id, code, `${verifier.slice(0, -1)}A`));
    const error = errorSchema.parse(await response.json());

    expect(response.status).toBe(400);
    expect(error.error).toBe("invalid_grant");
  });

  test("refreshes with a refresh token", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { client_id, code } = await codeFor(db, user.id);
    const first = tokensSchema.parse(await (await token(db, exchange(client_id, code))).json());

    const response = await token(
      db,
      formPost("/oauth/token", {
        grant_type: "refresh_token",
        client_id,
        refresh_token: first.refresh_token,
      }),
    );
    const next = tokensSchema.parse(await response.json());

    expect(next.access_token).not.toBe(first.access_token);
  });

  test.for([
    {
      name: "an unknown grant type",
      fields: { grant_type: "password" },
      error: "unsupported_grant_type",
    },
    {
      name: "a missing code",
      fields: { grant_type: "authorization_code" },
      error: "invalid_request",
    },
  ])("answers $name with $error", async ({ fields, error }, { db }) => {
    const response = await token(db, formPost("/oauth/token", fields));
    const body = errorSchema.parse(await response.json());

    expect(response.status).toBe(400);
    expect(body.error).toBe(error);
  });
});

describe("revoke", () => {
  test("ends the connection of a revoked token", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { client_id, code } = await codeFor(db, user.id);
    const tokens = tokensSchema.parse(await (await token(db, exchange(client_id, code))).json());

    const response = await revoke(db, formPost("/oauth/revoke", { token: tokens.access_token }));

    expect(response.status).toBe(200);
    expect(await authenticateAccessToken(db, tokens.access_token)).toBeUndefined();
  });

  test("refuses an oversized body", async ({ db }) => {
    const response = await revoke(db, formPost("/oauth/revoke", { token: "x".repeat(70_000) }));

    expect(response.status).toBe(413);
  });

  test("answers an unknown token with success", async ({ db }) => {
    const response = await revoke(
      db,
      formPost("/oauth/revoke", { token: faker.string.alphanumeric(40) }),
    );

    expect(response.status).toBe(200);
  });
});
