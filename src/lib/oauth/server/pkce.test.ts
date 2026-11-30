import { describe, expect, test } from "vitest";

import { pkceMatches } from "./pkce";

const verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
const challenge = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";

describe("pkceMatches", () => {
  test("accepts the RFC 7636 example pair", () => {
    const result = pkceMatches(verifier, challenge);

    expect(result).toBe(true);
  });

  test.for([
    { name: "a different verifier", presented: `${verifier.slice(0, -1)}A` },
    { name: "a verifier shorter than 43 characters", presented: "abc" },
    { name: "a verifier with forbidden characters", presented: `${verifier.slice(0, -1)}+` },
    { name: "the challenge itself", presented: challenge },
  ])("refuses $name", ({ presented }) => {
    const result = pkceMatches(presented, challenge);

    expect(result).toBe(false);
  });
});
