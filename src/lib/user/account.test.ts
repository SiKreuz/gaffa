import { describe, expect, test } from "vitest";

import { accountUrl, refreshPictureSearch } from "./account";

describe("accountUrl", () => {
  test.for([
    ["https://id.example.org", "https://id.example.org/settings/account"],
    ["https://id.example.org/", "https://id.example.org/settings/account"],
  ] as const)("%s → %s", ([issuer, expected]) => {
    expect(accountUrl(issuer)).toBe(expected);
  });

  test("returns null without an issuer", () => {
    expect(accountUrl("")).toBeNull();
  });
});

describe("refreshPictureSearch", () => {
  test.for([
    ["/more", "?/login&redirectTo=%2Fmore"],
    ["/gigs/1?tab=a", "?/login&redirectTo=%2Fgigs%2F1%3Ftab%3Da"],
  ] as const)("%s → %s", ([returnTo, expected]) => {
    expect(refreshPictureSearch(returnTo)).toBe(expected);
  });
});
