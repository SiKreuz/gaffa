import { describe, expect, test } from "vitest";
import { ZodError } from "zod";

import { effectiveRoles, shownRoles, storedRoles } from "./roles";

describe("effectiveRoles", () => {
  test.for([
    [false, "[]", ["viewer"]],
    [false, '["finance","logistics"]', ["viewer", "logistics", "finance"]],
    [false, '["admin"]', ["viewer", "admin"]],
    [true, "[]", ["crew"]],
    [true, '["admin"]', ["crew"]],
  ] as const)("crew %s with %s has %o", ([crew, roles, expected]) => {
    expect(effectiveRoles({ crew, roles })).toStrictEqual(expected);
  });

  test("throws for a stored role it does not know", () => {
    expect(() => effectiveRoles({ crew: false, roles: '["editor"]' })).toThrow(ZodError);
  });
});

describe("storedRoles", () => {
  test.for([
    [[], "[]"],
    [["admin", "booking", "booking"], '["booking","admin"]'],
  ] as const)("stores %o as %s", ([roles, expected]) => {
    expect(storedRoles(roles)).toBe(expected);
  });
});

describe("shownRoles", () => {
  test.for([
    [["viewer"], ["viewer"]],
    [
      ["viewer", "booking", "finance"],
      ["booking", "finance"],
    ],
    [["crew"], ["crew"]],
  ] as const)("shows %o as %o", ([roles, expected]) => {
    expect(shownRoles(roles)).toStrictEqual(expected);
  });
});
