import { describe, expect, test } from "vitest";

import { safeRedirect } from "./redirect";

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
