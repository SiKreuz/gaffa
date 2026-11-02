import { describe, expect, test } from "vitest";

import { addRole, postedRoles, roleLabel, toRole } from "./contact";

describe("toRole", () => {
  test.for([
    { text: "Technik", expected: "tech" },
    { text: " technik ", expected: "tech" },
    { text: "ANSPRECHPARTNER VOR ORT", expected: "onSite" },
    { text: "Veranstalter", expected: "organizer" },
    { text: "booker", expected: "booker" },
    { text: "onsite", expected: "onSite" },
    { text: "promoter", expected: "promoter" },
    { text: "  Merch ", expected: "Merch" },
    { text: "", expected: "" },
  ])("turns '$text' into '$expected'", ({ text, expected }) => {
    const role = toRole(text);

    expect(role).toBe(expected);
  });
});

describe("roleLabel", () => {
  test.for([
    { role: "tech", expected: "Technik" },
    { role: "onSite", expected: "Ansprechpartner vor Ort" },
    { role: "organizer", expected: "Veranstalter" },
    { role: "Merch", expected: "Merch" },
    { role: "Tech", expected: "Tech" },
  ])("shows '$role' as '$expected'", ({ role, expected }) => {
    const label = roleLabel(role);

    expect(label).toBe(expected);
  });
});

describe("addRole", () => {
  test.for([
    { draft: "Promoter", expected: ["booker", "promoter"] },
    { draft: "  Promoter ", expected: ["booker", "promoter"] },
    { draft: "Merch", expected: ["booker", "Merch"] },
    { draft: "", expected: ["booker"] },
    { draft: "   ", expected: ["booker"] },
    { draft: "Booker", expected: ["booker"] },
  ])("adds '$draft'", ({ draft, expected }) => {
    const roles = addRole(["booker"], draft);

    expect(roles).toStrictEqual(expected);
  });
});

describe("postedRoles", () => {
  test.for([
    { value: '["booker","tech"]', expected: ["booker", "tech"] },
    { value: "[]", expected: [] },
    { value: "kaputt", expected: [] },
    { value: "[1]", expected: [] },
  ])("reads $value", ({ value, expected }) => {
    const roles = postedRoles(value);

    expect(roles).toStrictEqual(expected);
  });
});
