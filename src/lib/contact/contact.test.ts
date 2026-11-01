import { describe, expect, test } from "vitest";

import { addRole } from "./contact";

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
