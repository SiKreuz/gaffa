import { timingSafeEqual } from "node:crypto";

const verifierPattern = /^[\w.~-]{43,128}$/u;

export function pkceMatches(verifier: string, challenge: string): boolean {
  if (!verifierPattern.test(verifier)) {
    return false;
  }
  const computed = Buffer.from(new Bun.CryptoHasher("sha256").update(verifier).digest("base64url"));
  const expected = Buffer.from(challenge);
  return computed.length === expected.length && timingSafeEqual(computed, expected);
}
