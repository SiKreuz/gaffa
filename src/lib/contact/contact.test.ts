import { describe, expect, test } from "vitest";

import { addRole, postedRoles } from "./contact";

describe("addRole", () => {
  test.for([
    { draft: "Promoter", expected: ["Booker", "Promoter"] },
    { draft: "  Promoter ", expected: ["Booker", "Promoter"] },
    { draft: "", expected: ["Booker"] },
    { draft: "   ", expected: ["Booker"] },
    { draft: "Booker", expected: ["Booker"] },
  ])("adds '$draft'", ({ draft, expected }) => {
    const roles = addRole(["Booker"], draft);

    expect(roles).toStrictEqual(expected);
  });
});

describe("postedRoles", () => {
  test.for([
    { value: '["Booker","Technik"]', expected: ["Booker", "Technik"] },
    { value: "[]", expected: [] },
    { value: "kaputt", expected: [] },
    { value: "[1]", expected: [] },
  ])("reads $value", ({ value, expected }) => {
    const roles = postedRoles(value);

    expect(roles).toStrictEqual(expected);
  });
});
