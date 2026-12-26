import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { loopbackRedirect, pkce } from "#lib/server/oauthTesting.js";
import { test } from "#lib/server/testing.js";

import { denied, decide, stringFields, toConsent } from "./consent";
import { exchangeCode, registerClient } from "./oauth.service";

const origin = "https://gaffa.example";
const redirectUri = loopbackRedirect;
const { verifier, challenge } = pkce;

describe("consent", () => {
  test("passes on only the OAuth parameters", () => {
    const params = { client_id: "c", state: "s", redirectTo: "/", extra: "x" };

    const consent = toConsent("Claude", redirectUri, params);

    expect(consent).toStrictEqual({
      clientName: "Claude",
      redirectHost: "localhost:4567",
      fields: { client_id: "c", state: "s" },
    });
  });

  test("keeps only text form fields", () => {
    const form = new FormData();
    form.set("state", "s");
    form.set("file", new File(["x"], "x.txt"));

    const fields = stringFields(form);

    expect(fields).toStrictEqual({ state: "s" });
  });

  test("sends an allowed request back with a code the client can trade", async ({
    db,
    insertUser,
  }) => {
    const user = await insertUser();
    const client = await registerClient(db, { redirect_uris: [redirectUri] });
    const state = faker.string.alphanumeric(12);
    const request = { clientId: client.id, redirectUri, codeChallenge: challenge, state };

    const location = new URL(await decide(db, { request, userId: user.id }, origin));
    const code = location.searchParams.get("code");
    assert(code !== null);
    const tokens = await exchangeCode(db, {
      clientId: client.id,
      code,
      redirectUri,
      codeVerifier: verifier,
    });

    expect(location.searchParams.get("state")).toBe(state);
    expect(tokens).not.toBe("invalid_grant");
  });

  test("sends a denied request back with access_denied", async ({ db }) => {
    const client = await registerClient(db, { redirect_uris: [redirectUri] });
    const request = { clientId: client.id, redirectUri, codeChallenge: challenge, state: "s" };

    const location = new URL(denied(request, origin));

    expect(Object.fromEntries(location.searchParams)).toStrictEqual({
      error: "access_denied",
      state: "s",
      iss: origin,
    });
  });
});
