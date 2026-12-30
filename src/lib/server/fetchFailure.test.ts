import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { fetchFailure } from "./fetchFailure";

describe("fetchFailure", () => {
  const secret = faker.string.alphanumeric(32);
  const path = `https://discord.test/api/webhooks/1/${secret}`;

  test.for([
    [
      "a refused connection",
      Object.assign(new TypeError(`no answer from ${path}`), { code: "ECONNREFUSED", path }),
      "TypeError ECONNREFUSED",
    ],
    ["a timeout", new DOMException("The operation timed out.", "TimeoutError"), "TimeoutError"],
    ["an error without a code", new TypeError(path), "TypeError"],
    ["a thrown string", path, "string"],
  ] as const)("names %s without its URL", ([, error, expected]) => {
    expect(fetchFailure(error)).toBe(expected);
  });
});
