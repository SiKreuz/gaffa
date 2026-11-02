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
    { text: "Organizer", expected: "organizer" },
    { text: " on-site contact ", expected: "onSite" },
    { text: "TECH", expected: "tech" },
    { text: "  Merch ", expected: "Merch" },
    { text: "", expected: "" },
  ])("turns '$text' into '$expected'", ({ text, expected }) => {
    const role = toRole(text);

    expect(role).toBe(expected);
  });
});

describe("roleLabel", () => {
  test.for([
    { role: "tech", locale: "de", expected: "Technik" },
    { role: "onSite", locale: "de", expected: "Ansprechpartner vor Ort" },
    { role: "organizer", locale: "de", expected: "Veranstalter" },
    { role: "tech", locale: "en", expected: "Tech" },
    { role: "onSite", locale: "en", expected: "On-site contact" },
    { role: "organizer", locale: "en", expected: "Organizer" },
    { role: "Merch", locale: "de", expected: "Merch" },
    { role: "Technik", locale: "en", expected: "Technik" },
  ] as const)("shows '$role' in $locale as '$expected'", ({ role, locale, expected }) => {
    const label = roleLabel(role, locale);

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
    { draft: "On-site contact", expected: ["booker", "onSite"] },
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
