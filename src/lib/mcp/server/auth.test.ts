import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { accessTokenFor, insertMember } from "#lib/server/mcpTesting.js";
import { test } from "#lib/server/testing.js";

import { authenticateMcp } from "./auth";

const origin = "https://gaffa.example";

function mcpRequest(headers: Record<string, string> = {}): Request {
  return new Request(`${origin}/mcp`, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
  });
}

const bearer = (token: string) => ({ authorization: `Bearer ${token}` });

describe("authenticateMcp", () => {
  test("lets a band member in with their access token", async ({ db }) => {
    const member = await insertMember(db, ["booking"]);
    const token = await accessTokenFor(db, member.id);

    const outcome = await authenticateMcp(db, mcpRequest(bearer(token)), origin);

    assert(!(outcome instanceof Response));

    expect(outcome.user).toStrictEqual(member);
  });

  test("points a request without a token to the resource metadata", async ({ db }) => {
    const outcome = await authenticateMcp(db, mcpRequest(), origin);

    assert(outcome instanceof Response);

    expect(outcome.status).toBe(401);
    expect(outcome.headers.get("www-authenticate")).toBe(
      `Bearer resource_metadata="${origin}/.well-known/oauth-protected-resource"`,
    );
  });

  test("ignores the session cookie", async ({ db }) => {
    const outcome = await authenticateMcp(
      db,
      mcpRequest({ cookie: `session=${faker.string.alphanumeric(40)}` }),
      origin,
    );

    assert(outcome instanceof Response);

    expect(outcome.status).toBe(401);
  });

  test("refuses an unknown token as invalid", async ({ db }) => {
    const outcome = await authenticateMcp(
      db,
      mcpRequest(bearer(faker.string.alphanumeric(40))),
      origin,
    );

    assert(outcome instanceof Response);

    expect(outcome.status).toBe(401);
    expect(outcome.headers.get("www-authenticate")).toContain('error="invalid_token"');
  });

  test("refuses crew", async ({ db, insertCrew }) => {
    const crew = await insertCrew();
    const token = await accessTokenFor(db, crew.id);

    const outcome = await authenticateMcp(db, mcpRequest(bearer(token)), origin);

    assert(outcome instanceof Response);

    expect(outcome.status).toBe(403);
  });

  test("refuses a request from a foreign web page", async ({ db }) => {
    const member = await insertMember(db);
    const token = await accessTokenFor(db, member.id);

    const outcome = await authenticateMcp(
      db,
      mcpRequest({ ...bearer(token), origin: "https://evil.example" }),
      origin,
    );

    assert(outcome instanceof Response);

    expect(outcome.status).toBe(403);
  });
});
