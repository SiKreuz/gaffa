import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { authorizationServerMetadata, protectedResourceMetadata } from "./metadata";

const origin = `https://${faker.internet.domainName()}`;

describe("oAuth metadata", () => {
  test("names /mcp as the resource and the app as its authorization server", () => {
    const metadata = protectedResourceMetadata(origin);

    expect(metadata).toMatchObject({
      resource: `${origin}/mcp`,
      authorization_servers: [origin],
    });
  });

  test("offers the code flow with S256 PKCE to public clients", () => {
    const metadata = authorizationServerMetadata(origin);

    expect(metadata).toStrictEqual({
      issuer: origin,
      authorization_endpoint: `${origin}/oauth/authorize`,
      token_endpoint: `${origin}/oauth/token`,
      registration_endpoint: `${origin}/oauth/register`,
      revocation_endpoint: `${origin}/oauth/revoke`,
      response_types_supported: ["code"],
      grant_types_supported: ["authorization_code", "refresh_token"],
      code_challenge_methods_supported: ["S256"],
      token_endpoint_auth_methods_supported: ["none"],
      revocation_endpoint_auth_methods_supported: ["none"],
    });
  });
});
