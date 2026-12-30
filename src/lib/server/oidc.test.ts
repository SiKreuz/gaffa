import { faker } from "@faker-js/faker/locale/en";
import { beforeAll, describe, expect, test } from "vitest";

import { now } from "#lib/server/clock.js";
import { createOidc, OidcUnavailableError } from "#lib/server/oidc.js";

const issuer = "https://id.example.com";
const clientId = "gaffa";
const redirectUri = "https://gigs.example.com/auth/callback";
const email = faker.internet.email();

let keys: CryptoKeyPair;
let jwk: JsonWebKey;

const base64url = (value: string | Uint8Array) => Buffer.from(value).toString("base64url");

async function idToken(nonce: string, profile: Record<string, string>) {
  const issuedAt = Math.floor(now().epochMilliseconds / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", kid: "test", typ: "JWT" }));
  const payload = base64url(
    JSON.stringify({
      iss: issuer,
      aud: clientId,
      sub: "pocket-1",
      email,
      ...profile,
      nonce,
      iat: issuedAt,
      exp: issuedAt + 300,
    }),
  );
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    keys.privateKey,
    new TextEncoder().encode(`${header}.${payload}`),
  );
  return `${header}.${payload}.${base64url(new Uint8Array(signature))}`;
}

function provider(nonce: () => string, profile: Record<string, string>) {
  return async (url: string) => {
    if (url === `${issuer}/.well-known/openid-configuration`) {
      return Response.json({
        issuer,
        authorization_endpoint: `${issuer}/authorize`,
        token_endpoint: `${issuer}/api/oidc/token`,
        jwks_uri: `${issuer}/.well-known/jwks.json`,
        id_token_signing_alg_values_supported: ["RS256"],
      });
    }
    if (url === `${issuer}/.well-known/jwks.json`) {
      return Response.json({ keys: [{ ...jwk, kid: "test", alg: "RS256", use: "sig" }] });
    }
    if (url === `${issuer}/api/oidc/token`) {
      return Response.json({
        access_token: "access",
        token_type: "Bearer",
        expires_in: 300,
        id_token: await idToken(nonce(), profile),
      });
    }
    return new Response("not found", { status: 404 });
  };
}

function setup(profile: Record<string, string> = {}) {
  let nonce = "";
  const oidc = createOidc({
    issuer,
    clientId,
    clientSecret: "secret",
    redirectUri,
    fetch: provider(() => nonce, profile),
  });
  return { oidc, setNonce: (value: string) => (nonce = value) };
}

const unreachable = () => Promise.reject(new TypeError("fetch failed"));

describe("oidc", () => {
  beforeAll(async () => {
    keys = await crypto.subtle.generateKey(
      {
        name: "RSASSA-PKCS1-v1_5",
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: "SHA-256",
      },
      true,
      ["sign", "verify"],
    );
    jwk = await crypto.subtle.exportKey("jwk", keys.publicKey);
  });

  test("builds an authorization url with state, nonce and PKCE", async () => {
    const { oidc } = setup();
    const { url, checks } = await oidc.start();

    expect(url.origin + url.pathname).toBe(`${issuer}/authorize`);
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid profile email",
      state: checks.state,
      nonce: checks.nonce,
      code_challenge_method: "S256",
    });
    expect(url.searchParams.get("code_challenge")).not.toBe(checks.codeVerifier);
  });

  test("exchanges the code for the user's claims with the display name", async () => {
    const { oidc, setNonce } = setup({ name: faker.person.fullName(), display_name: "Max" });
    const { checks } = await oidc.start();
    setNonce(checks.nonce);
    const callback = new URL(`${redirectUri}?code=abc&state=${checks.state}`);
    const claims = await oidc.finish(callback, checks);

    expect(claims).toStrictEqual({ sub: "pocket-1", email, name: "Max", picture: "" });
  });

  test("falls back to the full name without a display name", async () => {
    const { oidc, setNonce } = setup({ name: "Max Mustermann" });
    const { checks } = await oidc.start();
    setNonce(checks.nonce);
    const callback = new URL(`${redirectUri}?code=abc&state=${checks.state}`);
    const claims = await oidc.finish(callback, checks);

    expect(claims.name).toBe("Max Mustermann");
  });

  test("passes on the picture claim", async () => {
    const picture = `${issuer}/api/users/pocket-1/profile-picture.png`;
    const { oidc, setNonce } = setup({ picture });
    const { checks } = await oidc.start();
    setNonce(checks.nonce);
    const callback = new URL(`${redirectUri}?code=abc&state=${checks.state}`);
    const claims = await oidc.finish(callback, checks);

    expect(claims.picture).toBe(picture);
  });

  test("rejects a callback with a different state", async () => {
    const { oidc, setNonce } = setup();
    const { checks } = await oidc.start();
    setNonce(checks.nonce);
    const callback = new URL(`${redirectUri}?code=abc&state=forged`);

    await expect(oidc.finish(callback, checks)).rejects.toThrow("invalid response encountered");
  });

  test("rejects an id token with a different nonce", async () => {
    const { oidc, setNonce } = setup();
    const { checks } = await oidc.start();
    setNonce("replayed");
    const callback = new URL(`${redirectUri}?code=abc&state=${checks.state}`);

    await expect(oidc.finish(callback, checks)).rejects.toThrow(
      "unexpected JWT claim value encountered",
    );
  });

  const outages = [
    ["cannot be reached", unreachable],
    ["answers with an error", () => Promise.resolve(new Response("", { status: 502 }))],
  ] as const;

  test("reports a provider whose proxy answers 404 when a login starts", async () => {
    const oidc = createOidc({
      issuer,
      clientId,
      clientSecret: "secret",
      redirectUri,
      fetch: () => Promise.resolve(new Response("404 page not found", { status: 404 })),
    });

    await expect(oidc.start()).rejects.toThrow(OidcUnavailableError);
  });

  test.for(outages)("reports a provider that %s when a login starts", async ([, down]) => {
    const oidc = createOidc({ issuer, clientId, clientSecret: "secret", redirectUri, fetch: down });

    await expect(oidc.start()).rejects.toThrow(OidcUnavailableError);
  });

  test.for(outages)("reports a provider that %s when a login ends", async ([, down]) => {
    let answer: (url: string) => Promise<Response> = provider(() => "", {});
    const oidc = createOidc({
      issuer,
      clientId,
      clientSecret: "secret",
      redirectUri,
      fetch: (url) => answer(url),
    });
    const { checks } = await oidc.start();
    answer = down;
    const callback = new URL(`${redirectUri}?code=abc&state=${checks.state}`);

    await expect(oidc.finish(callback, checks)).rejects.toThrow(OidcUnavailableError);
  });

  test("starts a login once the provider is back", async () => {
    let answer: (url: string) => Promise<Response> = unreachable;
    const oidc = createOidc({
      issuer,
      clientId,
      clientSecret: "secret",
      redirectUri,
      fetch: (url) => answer(url),
    });
    await expect(oidc.start()).rejects.toThrow(OidcUnavailableError);
    answer = provider(() => "", {});

    const { url } = await oidc.start();

    expect(url.origin).toBe(issuer);
  });
});
