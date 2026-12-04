import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { now } from "./clock";
import { rateLimiter } from "./rateLimit";

const minute = 60 * 1000;

describe("rateLimiter", () => {
  test("allows calls up to the limit within a window", () => {
    const allow = rateLimiter({ limit: 3, windowMs: minute });
    const key = faker.string.alphanumeric(8);
    const at = now().epochMilliseconds;

    const results = [1, 2, 3, 4].map(() => allow(key, at));

    expect(results).toStrictEqual([true, true, true, false]);
  });

  test("starts over in the next window", () => {
    const allow = rateLimiter({ limit: 1, windowMs: minute });
    const key = faker.string.alphanumeric(8);
    const at = now().epochMilliseconds;
    allow(key, at);

    const later = allow(key, at + minute);

    expect(later).toBe(true);
  });

  test("counts each key on its own", () => {
    const allow = rateLimiter({ limit: 1, windowMs: minute });
    const at = now().epochMilliseconds;
    allow("first", at);

    const other = allow("second", at);

    expect(other).toBe(true);
  });
});
