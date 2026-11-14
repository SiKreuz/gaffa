import { describe, expect, test } from "vitest";

import { postedRoles, roleLabel, toRole } from "./contact";

describe("toRole", () => {
  test.for([
    { text: "Technik", expected: "tech" },
    { text: " technik ", expected: "tech" },
    { text: "ANSPRECHPARTNER VOR ORT", expected: "onSite" },
    { text: "booker", expected: "booker" },
    { text: "Booking", expected: "booker" },
    { text: "onsite", expected: "onSite" },
    { text: " on-site contact ", expected: "onSite" },
    { text: "TECH", expected: "tech" },
    { text: "organizer", expected: "booker" },
    { text: "Veranstalter", expected: "booker" },
    { text: "promoter", expected: "booker" },
  ])("turns '$text' into '$expected'", ({ text, expected }) => {
    const role = toRole(text);

    expect(role).toBe(expected);
  });

  test.for(["Merch", "", "Haustechnik"])("knows no role '%s'", (text) => {
    const role = toRole(text);

    expect(role).toBeUndefined();
  });
});

describe("roleLabel", () => {
  test.for([
    { role: "tech", locale: "de", expected: "Technik" },
    { role: "onSite", locale: "de", expected: "Ansprechpartner vor Ort" },
    { role: "booker", locale: "de", expected: "Booking" },
    { role: "tech", locale: "en", expected: "Tech" },
    { role: "onSite", locale: "en", expected: "On-site contact" },
    { role: "booker", locale: "en", expected: "Booking" },
  ] as const)("shows '$role' in $locale as '$expected'", ({ role, locale, expected }) => {
    const label = roleLabel(role, locale);

    expect(label).toBe(expected);
  });
});

describe("postedRoles", () => {
  test.for([
    { value: '["booker","tech"]', expected: ["booker", "tech"] },
    { value: "[]", expected: [] },
    { value: "kaputt", expected: [] },
    { value: "[1]", expected: [] },
    { value: '["Merch"]', expected: [] },
  ])("reads $value", ({ value, expected }) => {
    const roles = postedRoles(value);

    expect(roles).toStrictEqual(expected);
  });
});
