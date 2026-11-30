import { describe, expect, test } from "vitest";

import { isAllowedRedirectUri, redirectMatches } from "./oauth";

describe("isAllowedRedirectUri", () => {
  test.for([
    ["https://claude.ai/api/mcp/auth_callback", true],
    ["https://claude.com/api/mcp/auth_callback", true],
    ["https://evil.example/api/mcp/auth_callback", false],
    ["https://claude.ai.evil.example/callback", false],
    ["https://evil.example@claude.ai.example/callback", false],
    ["http://localhost:53124/callback", true],
    ["http://127.0.0.1:8080/callback", true],
    ["http://[::1]:8080/callback", true],
    ["http://example.com/callback", false],
    ["https://claude.ai/callback#fragment", false],
    ["data:text/html,callback", false],
    ["claude://callback", false],
    ["not a url", false],
  ] as const)("judges %s as %s", ([uri, allowed]) => {
    const result = isAllowedRedirectUri(uri);

    expect(result).toBe(allowed);
  });
});

describe("redirectMatches", () => {
  test.for([
    ["https://claude.ai/api/mcp/auth_callback", "https://claude.ai/api/mcp/auth_callback", true],
    ["https://claude.ai/api/mcp/auth_callback", "https://claude.ai/api/mcp/auth_callback/", false],
    ["https://claude.ai/api/mcp/auth_callback", "https://claude.ai/api/mcp/other", false],
    ["https://claude.ai/cb", "https://claude.ai:8443/cb", false],
    ["http://localhost:1234/callback", "http://localhost:5678/callback", true],
    ["http://127.0.0.1/callback", "http://127.0.0.1:5678/callback", true],
    ["http://localhost:1234/callback", "http://localhost:5678/other", false],
    ["http://localhost:1234/callback", "http://127.0.0.1:1234/callback", false],
    ["http://localhost:1234/callback?a=1", "http://localhost:9/callback?a=2", false],
  ] as const)("matches %s against %s: %s", ([registered, presented, matches]) => {
    const result = redirectMatches([registered], presented);

    expect(result).toBe(matches);
  });

  test("refuses a uri nobody registered", () => {
    const result = redirectMatches([], "https://claude.ai/api/mcp/auth_callback");

    expect(result).toBe(false);
  });
});
