import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { buildMember } from "#lib/testing/fixtures.js";

import { rsvpMarker, rsvpRoster, withAnswer, yesCount } from "./rsvp";

describe("rsvpRoster", () => {
  test("lists every member with their answer, null when open", () => {
    const [yes, no, open] = [buildMember(), buildMember(), buildMember()];
    const rsvps = [
      { userId: no.id, answer: "no" as const },
      { userId: yes.id, answer: "yes" as const },
    ];

    const roster = rsvpRoster([yes, no, open], rsvps);

    expect(roster).toStrictEqual([
      { ...yes, answer: "yes" },
      { ...no, answer: "no" },
      { ...open, answer: null },
    ]);
  });

  test("ignores answers of people who are not members", () => {
    const member = buildMember();

    const roster = rsvpRoster([member], [{ userId: faker.string.uuid(), answer: "yes" }]);

    expect(roster).toStrictEqual([{ ...member, answer: null }]);
  });
});

describe("rsvpMarker", () => {
  const today = "2026-11-01";
  const upcoming = "2026-11-02";
  const past = "2026-10-31";

  test.for([
    { name: "a Zusage", date: upcoming, status: "confirmed", myRsvp: "yes", expected: "yes" },
    { name: "an Absage", date: upcoming, status: "confirmed", myRsvp: "no", expected: "no" },
    {
      name: "an open upcoming gig",
      date: upcoming,
      status: "option",
      myRsvp: null,
      expected: "open",
    },
    { name: "an open gig today", date: today, status: "option", myRsvp: null, expected: "open" },
    {
      name: "a Zusage on a past gig",
      date: past,
      status: "played",
      myRsvp: "yes",
      expected: "yes",
    },
    { name: "an open past gig", date: past, status: "played", myRsvp: null, expected: null },
    { name: "a cancelled gig", date: upcoming, status: "cancelled", myRsvp: "yes", expected: null },
  ] as const)("marks $name as $expected", ({ date, status, myRsvp, expected }) => {
    expect(rsvpMarker({ date, status, myRsvp }, today)).toBe(expected);
  });
});

describe("withAnswer", () => {
  test("replaces the user's earlier answer and keeps the others", () => {
    const [me, other] = [faker.string.uuid(), faker.string.uuid()];
    const rsvps = [
      { userId: me, answer: "no" as const },
      { userId: other, answer: "yes" as const },
    ];

    const changed = withAnswer(rsvps, me, "yes");

    expect(changed).toStrictEqual([
      { userId: other, answer: "yes" },
      { userId: me, answer: "yes" },
    ]);
  });
});

describe("yesCount", () => {
  test("counts only the Zusagen", () => {
    const rsvps = [
      { userId: faker.string.uuid(), answer: "yes" as const },
      { userId: faker.string.uuid(), answer: "no" as const },
      { userId: faker.string.uuid(), answer: "yes" as const },
    ];

    expect(yesCount(rsvps)).toBe(2);
  });
});
