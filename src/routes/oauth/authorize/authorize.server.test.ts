import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";
import { z } from "zod";

import { registerClient } from "#lib/oauth/server/oauth.service.js";
import { config } from "#lib/server/config.js";
import type { Db } from "#lib/server/db.js";
import { claudeRedirect, pkce } from "#lib/server/oauthTesting.js";
import { test } from "#lib/server/routeTesting.js";

import { actions, load } from "./+page.server";

const route = { route: "/oauth/authorize", params: {} } as const;
const { allow, deny } = actions;
assert(allow);
assert(deny);

async function authorizeRequest(db: Db, overrides: Record<string, string> = {}) {
  const client = await registerClient(db, {
    redirect_uris: [claudeRedirect],
    client_name: faker.company.name(),
  });
  const state = faker.string.alphanumeric(16);
  const query = new URLSearchParams({
    response_type: "code",
    client_id: client.id,
    redirect_uri: claudeRedirect,
    code_challenge: pkce.challenge,
    code_challenge_method: "S256",
    state,
    ...overrides,
  });
  return { client, state, query: query.toString() };
}

function invalidRequest(state: string): string {
  const answer = new URLSearchParams({ error: "invalid_request", state, iss: config.origin });
  return `${claudeRedirect}?${answer.toString()}`;
}

function wayBack(result: unknown): URL {
  return new URL(z.object({ location: z.url() }).parse(result).location);
}

describe("the consent page", () => {
  test("sends an invalid request back to the app", async ({ db, visit, insertMember }) => {
    const { id: as } = await insertMember();
    const { state, query } = await authorizeRequest(db, { code_challenge_method: "plain" });

    const visited = await visit({ ...route, as, search: `?${query}` }, load);

    expect(visited).toMatchObject({ status: 303, location: invalidRequest(state) });
  });

  test("keeps a request with an unregistered return address in Gaffa", async ({
    db,
    visit,
    insertMember,
  }) => {
    const { id: as } = await insertMember();
    const { query } = await authorizeRequest(db, { redirect_uri: "https://evil.example/cb" });

    const visited = await visit({ ...route, as, search: `?${query}` }, load);

    expect(visited).toMatchObject({ status: 200, location: null, result: { consent: null } });
  });

  test.for([
    { name: "allow", action: allow, param: "code", value: /^.+$/u },
    { name: "deny", action: deny, param: "error", value: /^access_denied$/u },
  ])(
    "answers $name with the way back and still names the app",
    async ({ name, action, param, value }, { db, visit, insertMember }) => {
      const { id: as } = await insertMember();
      const { client, state, query } = await authorizeRequest(db);
      const target = { ...route, as, search: `?/${name}&${query}` };

      const posted = await visit({ ...target, form: {} }, action);
      const rendered = await visit(target, load);

      const location = wayBack(posted.result);

      expect(location.origin + location.pathname).toBe(claudeRedirect);
      expect(location.searchParams.get(param)).toMatch(value);
      expect(location.searchParams.get("state")).toBe(state);
      expect(rendered.result).toMatchObject({ consent: { clientName: client.name } });
    },
  );

  test.for([
    { name: "allow", action: allow },
    { name: "deny", action: deny },
  ])(
    "refuses $name for an unregistered return address",
    async ({ name, action }, { db, visit, insertMember }) => {
      const { id: as } = await insertMember();
      const { query } = await authorizeRequest(db, { redirect_uri: "https://evil.example/cb" });

      const posted = await visit({ ...route, as, search: `?/${name}&${query}`, form: {} }, action);

      expect(posted).toMatchObject({ status: 400, location: null });
      expect(posted.result).not.toHaveProperty("location");
    },
  );

  test.for([
    { name: "allow", action: allow },
    { name: "deny", action: deny },
  ])(
    "answers $name on an invalid request with the error for the app",
    async ({ name, action }, { db, visit, insertMember }) => {
      const { id: as } = await insertMember();
      const { state, query } = await authorizeRequest(db, { code_challenge_method: "plain" });

      const posted = await visit({ ...route, as, search: `?/${name}&${query}`, form: {} }, action);

      expect(posted).toMatchObject({ status: 200, result: { location: invalidRequest(state) } });
    },
  );
});
