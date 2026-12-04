import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import type { UserId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { authorizedCode, claudeRedirect, connectedClient, pkce } from "#lib/server/oauthTesting.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { accessLifetime, codeLifetime, refreshLifetime } from "../oauth";
import {
  authenticateAccessToken,
  exchangeCode,
  findClient,
  refreshGrant,
  registerClient,
  revokeToken,
} from "./oauth.service";

const { verifier } = pkce;
const redirectUri = claudeRedirect;

const authorized = (db: Db, userId: UserId, now = new Date()) =>
  authorizedCode(db, userId, { redirectUri, now, name: "Claude" });

describe("client registration", () => {
  test("registers a client that can be found by its id", async ({ db }) => {
    const name = faker.company.name();

    const client = await registerClient(db, { redirect_uris: [redirectUri], client_name: name });
    const found = await findClient(db, client.id);

    expect(found).toStrictEqual({ id: client.id, name, redirectUris: [redirectUri] });
  });

  test("finds no unknown client", async ({ db }) => {
    const found = await findClient(db, fakeId("oauthClient"));

    expect(found).toBeUndefined();
  });
});

describe("code exchange", () => {
  test("trades a code and its verifier for tokens", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { client, code } = await authorized(db, user.id);

    const tokens = await exchangeCode(db, {
      clientId: client.id,
      code,
      redirectUri,
      codeVerifier: verifier,
    });

    assert(tokens !== "invalid_grant");
    expect(tokens.expiresIn).toBe(accessLifetime / 1000);
  });

  test("lets the access token authenticate its user", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { client, code } = await authorized(db, user.id);
    const tokens = await exchangeCode(db, {
      clientId: client.id,
      code,
      redirectUri,
      codeVerifier: verifier,
    });
    assert(tokens !== "invalid_grant");

    const grant = await authenticateAccessToken(db, tokens.accessToken);

    expect(grant?.userId).toBe(user.id);
  });

  test("accepts a code only once", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { client, code } = await authorized(db, user.id);
    const request = { clientId: client.id, code, redirectUri, codeVerifier: verifier };
    await exchangeCode(db, request);

    const second = await exchangeCode(db, request);

    expect(second).toBe("invalid_grant");
  });

  test.for([
    ["a wrong verifier", { codeVerifier: `${verifier.slice(0, -1)}A` }],
    ["another redirect uri", { redirectUri: "https://claude.ai/other" }],
    ["an unknown code", { code: "unknown" }],
  ] as const)("refuses %s", async ([, override], { db, insertUser }) => {
    const user = await insertUser();
    const { client, code } = await authorized(db, user.id);

    const tokens = await exchangeCode(db, {
      clientId: client.id,
      code,
      redirectUri,
      codeVerifier: verifier,
      ...override,
    });

    expect(tokens).toBe("invalid_grant");
  });

  test("refuses a code issued to another client", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { code } = await authorized(db, user.id);
    const other = await registerClient(db, { redirect_uris: [redirectUri] });

    const tokens = await exchangeCode(db, {
      clientId: other.id,
      code,
      redirectUri,
      codeVerifier: verifier,
    });

    expect(tokens).toBe("invalid_grant");
  });

  test("refuses an expired code", async ({ db, insertUser }) => {
    const user = await insertUser();
    const issuedAt = new Date();
    const { client, code } = await authorized(db, user.id, issuedAt);
    const later = new Date(issuedAt.getTime() + codeLifetime + 1);

    const tokens = await exchangeCode(
      db,
      { clientId: client.id, code, redirectUri, codeVerifier: verifier },
      later,
    );

    expect(tokens).toBe("invalid_grant");
  });
});

const connected = (db: Db, userId: UserId, now = new Date()) =>
  connectedClient(db, userId, { redirectUri, now });

describe("access tokens", () => {
  test("refuses an expired access token", async ({ db, insertUser }) => {
    const user = await insertUser();
    const now = new Date();
    const { tokens } = await connected(db, user.id, now);

    const grant = await authenticateAccessToken(
      db,
      tokens.accessToken,
      new Date(now.getTime() + accessLifetime + 1),
    );

    expect(grant).toBeUndefined();
  });

  test("refuses the refresh token as an access token", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { tokens } = await connected(db, user.id);

    const grant = await authenticateAccessToken(db, tokens.refreshToken);

    expect(grant).toBeUndefined();
  });

  test("does not store a token itself", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { tokens } = await connected(db, user.id);

    const stored = await db.orm.OAuthGrant.where({ accessHash: tokens.accessToken }).first();

    expect(stored).toBeNull();
  });
});

describe("refresh", () => {
  test("keeps the connection when a client retries a refresh right away", async ({
    db,
    insertUser,
  }) => {
    const user = await insertUser();
    const now = new Date();
    const { client, tokens } = await connected(db, user.id, now);
    const request = { clientId: client.id, refreshToken: tokens.refreshToken };
    const next = await refreshGrant(db, request, now);
    assert(next !== "invalid_grant");

    const retry = await refreshGrant(db, request, new Date(now.getTime() + 5000));

    expect(retry).toBe("invalid_grant");
    expect(await authenticateAccessToken(db, next.accessToken, now)).toBeDefined();
  });

  test("rotates both tokens", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { client, tokens } = await connected(db, user.id);

    const next = await refreshGrant(db, { clientId: client.id, refreshToken: tokens.refreshToken });

    assert(next !== "invalid_grant");
    expect(await authenticateAccessToken(db, tokens.accessToken)).toBeUndefined();
    expect((await authenticateAccessToken(db, next.accessToken))?.userId).toBe(user.id);
  });

  test("revokes the connection when a spent refresh token comes back", async ({
    db,
    insertUser,
  }) => {
    const user = await insertUser();
    const now = new Date();
    const { client, tokens } = await connected(db, user.id, now);
    const request = { clientId: client.id, refreshToken: tokens.refreshToken };
    const next = await refreshGrant(db, request, now);
    assert(next !== "invalid_grant");

    const replay = await refreshGrant(db, request, new Date(now.getTime() + 60_000));

    expect(replay).toBe("invalid_grant");
    expect(await authenticateAccessToken(db, next.accessToken, now)).toBeUndefined();
  });

  test("refuses a refresh token of another client", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { tokens } = await connected(db, user.id);
    const other = await registerClient(db, { redirect_uris: [redirectUri] });

    const next = await refreshGrant(db, { clientId: other.id, refreshToken: tokens.refreshToken });

    expect(next).toBe("invalid_grant");
  });

  test("refuses an expired refresh token", async ({ db, insertUser }) => {
    const user = await insertUser();
    const now = new Date();
    const { client, tokens } = await connected(db, user.id, now);

    const next = await refreshGrant(
      db,
      { clientId: client.id, refreshToken: tokens.refreshToken },
      new Date(now.getTime() + refreshLifetime + 1),
    );

    expect(next).toBe("invalid_grant");
  });
});

describe("revoking", () => {
  test.for(["accessToken", "refreshToken"] as const)(
    "ends the connection by its %s",
    async (kind, { db, insertUser }) => {
      const user = await insertUser();
      const { client, tokens } = await connected(db, user.id);

      await revokeToken(db, tokens[kind]);

      expect(await authenticateAccessToken(db, tokens.accessToken)).toBeUndefined();
      expect(
        await refreshGrant(db, { clientId: client.id, refreshToken: tokens.refreshToken }),
      ).toBe("invalid_grant");
    },
  );

  test("ignores an unknown token", async ({ db }) => {
    await expect(revokeToken(db, "unknown")).resolves.toBeUndefined();
  });
});
