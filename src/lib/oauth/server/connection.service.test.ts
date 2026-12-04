import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import type { UserId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { connectedClient, loopbackRedirect } from "#lib/server/oauthTesting.js";
import { test } from "#lib/server/testing.js";

import { refreshLifetime } from "../oauth";
import { disconnect, listConnections, pruneOAuth } from "./connection.service";
import { authenticateAccessToken, findClient, registerClient, revokeToken } from "./oauth.service";

const day = 24 * 60 * 60 * 1000;

const connect = (db: Db, userId: UserId, now = new Date(), name = faker.company.name()) =>
  connectedClient(db, userId, { now, name });

describe("connections", () => {
  test("lists a person's connections with the app's name", async ({ db, insertUser }) => {
    const user = await insertUser();
    const now = new Date();
    const { client } = await connect(db, user.id, now);

    const connections = await listConnections(db, user.id);

    expect(connections.map(({ id: _id, ...shown }) => shown)).toStrictEqual([
      { clientName: client.name, createdAt: now, lastUsedAt: now },
    ]);
  });

  test("lists nobody else's connections", async ({ db, insertUser }) => {
    const user = await insertUser();
    const other = await insertUser();
    await connect(db, other.id);

    const connections = await listConnections(db, user.id);

    expect(connections).toStrictEqual([]);
  });

  test("disconnects one of the person's own connections", async ({ db, insertUser }) => {
    const user = await insertUser();
    const { tokens } = await connect(db, user.id);
    const [connection] = await listConnections(db, user.id);
    assert(connection);

    await disconnect(db, user.id, connection.id);

    expect(await authenticateAccessToken(db, tokens.accessToken)).toBeUndefined();
  });

  test("leaves someone else's connection alone", async ({ db, insertUser }) => {
    const user = await insertUser();
    const other = await insertUser();
    const { tokens } = await connect(db, other.id);
    const [connection] = await listConnections(db, other.id);
    assert(connection);

    await disconnect(db, user.id, connection.id);

    expect(await authenticateAccessToken(db, tokens.accessToken)).toBeDefined();
  });
});

describe("pruning", () => {
  test("removes clients never used within a day", async ({ db }) => {
    const client = await registerClient(db, { redirect_uris: [loopbackRedirect] });

    await pruneOAuth(db, new Date(Date.now() + day + 1000));

    expect(await findClient(db, client.id)).toBeUndefined();
  });

  test("keeps a fresh client", async ({ db }) => {
    const client = await registerClient(db, { redirect_uris: [loopbackRedirect] });

    await pruneOAuth(db, new Date());

    expect(await findClient(db, client.id)).toBeDefined();
  });

  test("removes connections whose refresh token ran out", async ({ db, insertUser }) => {
    const user = await insertUser();
    const now = new Date();
    await connect(db, user.id, now);

    await pruneOAuth(db, new Date(now.getTime() + refreshLifetime + 1));

    expect(await listConnections(db, user.id)).toStrictEqual([]);
  });

  test("keeps a used client and its live connection", async ({ db, insertUser }) => {
    const user = await insertUser();
    const now = new Date();
    const { client } = await connect(db, user.id, now);

    await pruneOAuth(db, new Date(now.getTime() + 2 * day));

    expect(await findClient(db, client.id)).toBeDefined();
    expect(await listConnections(db, user.id)).toHaveLength(1);
  });

  test("removes a long unused client without connections", async ({ db, insertUser }) => {
    const user = await insertUser();
    const now = new Date();
    const { client, tokens } = await connect(db, user.id, now);
    await revokeToken(db, tokens.refreshToken);

    await pruneOAuth(db, new Date(now.getTime() + refreshLifetime + 1));

    expect(await findClient(db, client.id)).toBeUndefined();
  });
});
