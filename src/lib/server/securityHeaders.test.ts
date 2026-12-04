import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { applySecurityHeaders } from "./securityHeaders";

const pageCsp = "default-src 'self'; script-src 'self' 'nonce-abc'";
const issuerHost = faker.internet.domainName();
const issuer = `https://${issuerHost}/${faker.lorem.slug()}`;
const httpsOrigin = `https://${faker.internet.domainName()}`;

function pageHeaders(): Headers {
  return new Headers({ "content-security-policy": pageCsp });
}

describe("applySecurityHeaders", () => {
  test("allows form posts to the app and the identity provider's origin", () => {
    const headers = pageHeaders();

    applySecurityHeaders(headers, { oidcIssuer: issuer, origin: httpsOrigin });

    expect(headers.get("content-security-policy")).toBe(
      `${pageCsp}; form-action 'self' https://${issuerHost}`,
    );
  });

  test("allows form posts only to the app without an identity provider", () => {
    const headers = pageHeaders();

    applySecurityHeaders(headers, { oidcIssuer: "", origin: httpsOrigin });

    expect(headers.get("content-security-policy")).toBe(`${pageCsp}; form-action 'self'`);
  });

  test("adds no policy to responses without one", () => {
    const headers = new Headers();

    applySecurityHeaders(headers, { oidcIssuer: issuer, origin: httpsOrigin });

    expect(headers.has("content-security-policy")).toBe(false);
  });

  test("sets the hardening headers", () => {
    const headers = new Headers();

    applySecurityHeaders(headers, { oidcIssuer: issuer, origin: httpsOrigin });

    expect(headers.get("x-content-type-options")).toBe("nosniff");
    expect(headers.get("referrer-policy")).toBe("strict-origin-when-cross-origin");
    expect(headers.get("permissions-policy")).toBe("camera=(), microphone=(), geolocation=()");
  });

  test.for([
    [httpsOrigin, "max-age=63072000; includeSubDomains"],
    ["http://localhost:5173", null],
  ] as const)("sets HSTS for %s to %s", ([origin, expected]) => {
    const headers = new Headers();

    applySecurityHeaders(headers, { oidcIssuer: issuer, origin });

    expect(headers.get("strict-transport-security")).toBe(expected);
  });
});
