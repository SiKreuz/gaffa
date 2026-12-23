import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import type { Db } from "#lib/server/db.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { checkAuthorize } from "./authorize";
import { registerClient } from "./oauth.service";

const origin = "https://gaffa.example";
const redirectUri = "https://claude.ai/api/mcp/auth_callback";
const challenge = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";

async function request(db: Db, overrides: Record<string, string | undefined> = {}) {
  const client = await registerClient(db, {
    redirect_uris: [redirectUri],
    client_name: faker.company.name(),
  });
  const fields: Record<string, string | undefined> = {
    response_type: "code",
    client_id: client.id,
    redirect_uri: redirectUri,
    code_challenge: challenge,
    code_challenge_method: "S256",
    state: faker.string.alphanumeric(16),
    resource: `${origin}/mcp`,
    ...overrides,
  };
  const defined = Object.entries(fields).filter(
    (entry): entry is [string, string] => entry[1] !== undefined,
  );
  return { client, fields, params: Object.fromEntries(defined) };
}

describe("checkAuthorize", () => {
  test("asks for consent on a valid request", async ({ db }) => {
    const { client, params } = await request(db);

    const outcome = await checkAuthorize(db, params, origin);

    assert(outcome.kind === "consent");

    expect(outcome.client.name).toBe(client.name);
    expect(outcome.request.codeChallenge).toBe(challenge);
  });

  test("accepts a request without a resource", async ({ db }) => {
    const { params } = await request(db, { resource: undefined });

    const outcome = await checkAuthorize(db, params, origin);

    expect(outcome.kind).toBe("consent");
  });

  test.for([
    { name: "an unknown client", override: { client_id: fakeId("oauthClient") } },
    { name: "a malformed client id", override: { client_id: "nope" } },
    { name: "an unregistered redirect", override: { redirect_uri: "https://evil.example/cb" } },
  ])("refuses $name without redirecting", async ({ override }, { db }) => {
    const { params } = await request(db, override);

    const outcome = await checkAuthorize(db, params, origin);

    expect(outcome.kind).toBe("badClient");
  });

  test.for([
    {
      name: "a plain challenge",
      override: { code_challenge_method: "plain" },
      error: "invalid_request",
    },
    { name: "no challenge", override: { code_challenge: undefined }, error: "invalid_request" },
    { name: "a token response", override: { response_type: "token" }, error: "invalid_request" },
    {
      name: "a foreign resource",
      override: { resource: "https://other.example/mcp" },
      error: "invalid_target",
    },
  ])("sends $name back with $error and the state", async ({ override, error }, { db }) => {
    const { fields, params } = await request(db, override);

    const outcome = await checkAuthorize(db, params, origin);

    assert(outcome.kind === "redirect");
    const location = new URL(outcome.location);

    expect(location.origin + location.pathname).toBe(redirectUri);
    expect(Object.fromEntries(location.searchParams)).toStrictEqual({
      error,
      state: fields.state,
      iss: origin,
    });
  });
});
