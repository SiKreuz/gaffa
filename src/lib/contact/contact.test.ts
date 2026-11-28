import { describe, expect, test } from "vitest";

import { buildContactListItem } from "#lib/testing/contactFixtures.js";
import { buildContact } from "#lib/testing/fixtures.js";

import { belongsTo, filterContacts, postedRoles, roleLabel, toRole } from "./contact";

describe("belongsTo", () => {
  test.for([
    { kind: "venue", id: "venue-1", expected: true },
    { kind: "act", id: "act-1", expected: true },
    { kind: "act", id: "venue-1", expected: false },
    { kind: "venue", id: "venue-2", expected: false },
  ] as const)("answers $expected for $kind $id", ({ kind, id, expected }) => {
    const contact = buildContact({
      owners: [
        { kind: "venue", id: "venue-1" },
        { kind: "act", id: "act-1" },
      ],
    });

    expect(belongsTo(contact, { kind, id })).toBe(expected);
  });
});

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

describe("filterContacts", () => {
  const venue = { kind: "venue", id: "venue-1", name: "Kulturfabrik" } as const;
  const act = { kind: "act", id: "act-1", name: "Neon Ferns" } as const;
  const atVenue = buildContactListItem({ name: "Jana Krüger", assignments: [venue] });
  const withBand = buildContactListItem({ name: "Lars Otto", assignments: [act] });
  const loose = buildContactListItem({ name: "Paula Witt", assignments: [] });
  const contacts = [atVenue, withBand, loose];

  test.for([
    { filter: "all", query: "", expected: [atVenue, withBand, loose] },
    { filter: "venue", query: "", expected: [atVenue] },
    { filter: "act", query: "", expected: [withBand] },
    { filter: "none", query: "", expected: [loose] },
    { filter: "all", query: "  krü ", expected: [atVenue] },
    { filter: "all", query: "neon", expected: [withBand] },
    { filter: "venue", query: "lars", expected: [] },
  ] as const)("keeps $filter contacts matching '$query'", ({ filter, query, expected }) => {
    const kept = filterContacts(contacts, { filter, query });

    expect(kept).toStrictEqual(expected);
  });
});
