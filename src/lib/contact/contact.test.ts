import { describe, expect, test } from "vitest";

import { actIdSchema } from "#lib/ids.js";
import { buildContactListItem } from "#lib/testing/contactFixtures.js";
import { buildContact } from "#lib/testing/fixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import { belongsTo, filterContacts, postedRoles, roleLabel, toRole } from "./contact";
import type { ContactOwner } from "./contact.types";

describe("belongsTo", () => {
  const venueId = fakeId("venue");
  const actId = fakeId("act");

  test.for<{ case: string; owner: ContactOwner; expected: boolean }>([
    { case: "its venue", owner: { kind: "venue", id: venueId }, expected: true },
    { case: "its band", owner: { kind: "act", id: actId }, expected: true },
    {
      case: "a band with its venue's id",
      owner: { kind: "act", id: actIdSchema.parse(venueId) },
      expected: false,
    },
    { case: "another venue", owner: { kind: "venue", id: fakeId("venue") }, expected: false },
  ])("answers $expected for $case", ({ owner, expected }) => {
    const contact = buildContact({
      owners: [
        { kind: "venue", id: venueId },
        { kind: "act", id: actId },
      ],
    });

    expect(belongsTo(contact, owner)).toBe(expected);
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
  const venue = { kind: "venue", id: fakeId("venue"), name: "Kulturfabrik" } as const;
  const act = { kind: "act", id: fakeId("act"), name: "Neon Ferns" } as const;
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
