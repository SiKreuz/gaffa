import { describe, expect, test } from "vitest";

import { failedLoginSearch, loginFailure, safeRedirect } from "./redirect";

describe("safeRedirect", () => {
  test.for([
    ["/gigs/123", "/gigs/123"],
    ["/tours?jahr=2026", "/tours?jahr=2026"],
    [null, "/"],
    ["", "/"],
    ["https://evil.example.com", "/"],
    ["//evil.example.com", "/"],
    [String.raw`/\evil.example.com`, "/"],
    ["gigs", "/"],
    ["/\t/evil.example.com", "/"],
    ["/\n/evil.example.com", "/"],
    ["/..//evil.example.com", "/"],
    ["/a/..//evil.example.com", "/"],
    [String.raw`/./\/evil.example.com`, "/"],
    ["/%2F%2Fevil.example.com", "/%2F%2Fevil.example.com"],
    ["/gigs/1?tab=a#notes", "/gigs/1?tab=a#notes"],
  ] as const)("%s → %s", ([target, expected]) => {
    expect(safeRedirect(target)).toBe(expected);
  });
});

describe("failedLoginSearch", () => {
  test.for([
    ["/gigs/123?tab=a", "?error&redirectTo=%2Fgigs%2F123%3Ftab%3Da"],
    ["/", "?error"],
    [undefined, "?error"],
    ["//evil.example.com", "?error"],
  ] as const)("%s → %s", ([redirectTo, expected]) => {
    expect(failedLoginSearch(redirectTo)).toBe(expected);
  });

  test("names the reason", () => {
    expect(failedLoginSearch("/gigs/1", "unavailable")).toBe(
      "?error=unavailable&redirectTo=%2Fgigs%2F1",
    );
  });
});

describe("loginFailure", () => {
  test.for([
    ["", null],
    ["?error", "refused"],
    ["?error=maybe", "refused"],
    ["?error=unavailable", "unavailable"],
  ] as const)("%o → %s", ([search, expected]) => {
    expect(loginFailure(new URLSearchParams(search))).toBe(expected);
  });
});
