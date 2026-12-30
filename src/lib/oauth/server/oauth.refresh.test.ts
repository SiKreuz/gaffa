import { assert, describe, expect } from "vitest";

import type { OAuthClientId, UserId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import { claudeRedirect, connectedClient } from "#lib/server/oauthTesting.js";
import { test } from "#lib/server/testing.js";

import { refreshLifetime } from "../oauth";
import {
  authenticateAccessToken,
  refreshGrant,
  registerClient,
  revokeToken,
} from "./oauth.service";
import type { TokenSet } from "./oauth.service";

const redirectUri = claudeRedirect;

const connected = (db: Db, userId: UserId, at = now()) =>
  connectedClient(db, userId, { redirectUri, at });

type Refresh = { clientId: OAuthClientId; refreshToken: string };

async function refreshed(
  db: Db,
  request: Refresh,
  times: number,
  at: Temporal.Instant,
): Promise<TokenSet> {
  const tokens = await refreshGrant(db, request, at);
  assert(tokens !== "invalid_grant");
  const next = { ...request, refreshToken: tokens.refreshToken };
  return times === 1 ? tokens : refreshed(db, next, times - 1, at);
}

describe("refresh", () => {
  test("keeps the connection when a client retries a refresh right away", async ({
    db,
    insertUser,
  }) => {
    const user = await insertUser();
    const at = now();
    const { client, tokens } = await connected(db, user.id, at);
    const request = { clientId: client.id, refreshToken: tokens.refreshToken };
    const next = await refreshGrant(db, request, at);
    assert(next !== "invalid_grant");

    const retry = await refreshGrant(db, request, at.add({ milliseconds: 5000 }));

    expect(retry).toBe("invalid_grant");
    expect(await authenticateAccessToken(db, next.accessToken, at)).toBeDefined();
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
    const at = now();
    const { client, tokens } = await connected(db, user.id, at);
    const request = { clientId: client.id, refreshToken: tokens.refreshToken };
    const next = await refreshGrant(db, request, at);
    assert(next !== "invalid_grant");

    const replay = await refreshGrant(db, request, at.add({ milliseconds: 60_000 }));

    expect(replay).toBe("invalid_grant");
    expect(await authenticateAccessToken(db, next.accessToken, at)).toBeUndefined();
  });

  test.for([
    ["within the retry window", 5000],
    ["after its own expiry", 2 * refreshLifetime],
  ] as const)(
    "revokes the connection when an older spent token comes back %s",
    async ([, wait], { db, insertUser }) => {
      const user = await insertUser();
      const at = now();
      const { client, tokens } = await connected(db, user.id, at);
      const first = { clientId: client.id, refreshToken: tokens.refreshToken };
      const latest = await refreshed(db, first, 3, at);

      const replay = await refreshGrant(db, first, at.add({ milliseconds: wait }));

      expect(replay).toBe("invalid_grant");
      expect(await authenticateAccessToken(db, latest.accessToken, at)).toBeUndefined();
    },
  );

  test("forgets the spent tokens of a connection that ended", async ({ db, insertUser }) => {
    const user = await insertUser();
    const at = now();
    const { client, tokens } = await connected(db, user.id, at);
    const first = { clientId: client.id, refreshToken: tokens.refreshToken };
    const latest = await refreshed(db, first, 3, at);
    const before = await db.orm.OAuthSpentToken.all();

    await revokeToken(db, latest.accessToken);

    expect(before).toHaveLength(2);
    expect(await db.orm.OAuthSpentToken.all()).toStrictEqual([]);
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
    const at = now();
    const { client, tokens } = await connected(db, user.id, at);

    const next = await refreshGrant(
      db,
      { clientId: client.id, refreshToken: tokens.refreshToken },
      at.add({ milliseconds: refreshLifetime + 1 }),
    );

    expect(next).toBe("invalid_grant");
  });
});
