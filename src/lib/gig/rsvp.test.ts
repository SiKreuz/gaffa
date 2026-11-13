import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { buildMember } from "#lib/testing/fixtures.js";

import { rosterGroups, rsvpMarker, rsvpRoster, withAnswer, yesCount } from "./rsvp";

describe("rsvpRoster", () => {
  test("lists every member with their answer, null when open", () => {
    const [yes, no, open] = [buildMember(), buildMember(), buildMember()];
    const admin = faker.person.firstName();
    const rsvps = [
      { userId: no.id, answer: "no" as const, answeredBy: null },
      { userId: yes.id, answer: "yes" as const, answeredBy: admin },
    ];

    const roster = rsvpRoster([yes, no, open], rsvps);

    expect(roster).toStrictEqual([
      { ...yes, answer: "yes", answeredBy: admin },
      { ...no, answer: "no", answeredBy: null },
      { ...open, answer: null, answeredBy: null },
    ]);
  });

  test("ignores answers of people who are not members", () => {
    const member = buildMember();

    const roster = rsvpRoster(
      [member],
      [{ userId: faker.string.uuid(), answer: "yes", answeredBy: null }],
    );

    expect(roster).toStrictEqual([{ ...member, answer: null, answeredBy: null }]);
  });
});

describe("rosterGroups", () => {
  test("groups member names by answer in the order yes, no, open", () => {
    const [yes, alsoYes, no, open] = [buildMember(), buildMember(), buildMember(), buildMember()];
    const rsvps = [
      { userId: no.id, answer: "no" as const },
      { userId: yes.id, answer: "yes" as const },
      { userId: alsoYes.id, answer: "yes" as const },
    ];

    const groups = rosterGroups([yes, alsoYes, no, open], rsvps);

    expect(groups).toStrictEqual([
      { answer: "yes", names: [yes.name, alsoYes.name] },
      { answer: "no", names: [no.name] },
      { answer: null, names: [open.name] },
    ]);
  });

  test("leaves out empty groups", () => {
    const member = buildMember();

    const groups = rosterGroups([member], [{ userId: member.id, answer: "no" }]);

    expect(groups).toStrictEqual([{ answer: "no", names: [member.name] }]);
  });

  test("returns no groups without members", () => {
    const groups = rosterGroups([], [{ userId: faker.string.uuid(), answer: "yes" }]);

    expect(groups).toStrictEqual([]);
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
  const [me, other] = [faker.string.uuid(), faker.string.uuid()];
  const rsvps = [
    { userId: me, answer: "no" as const, answeredBy: null },
    { userId: other, answer: "yes" as const, answeredBy: null },
  ];

  test("replaces the user's earlier answer and keeps the others", () => {
    const changed = withAnswer(rsvps, { userId: me, answer: "yes" });

    expect(changed).toStrictEqual([
      { userId: other, answer: "yes", answeredBy: null },
      { userId: me, answer: "yes", answeredBy: null },
    ]);
  });

  test("records who answered for the member", () => {
    const admin = faker.person.firstName();

    const changed = withAnswer(rsvps, { userId: other, answer: "no", answeredBy: admin });

    expect(changed).toStrictEqual([
      { userId: me, answer: "no", answeredBy: null },
      { userId: other, answer: "no", answeredBy: admin },
    ]);
  });

  test("removes the answer when it is reset to open", () => {
    const changed = withAnswer(rsvps, { userId: me, answer: "open" });

    expect(changed).toStrictEqual([{ userId: other, answer: "yes", answeredBy: null }]);
  });
});

describe("yesCount", () => {
  test("counts only the Zusagen", () => {
    const rsvps = [
      { userId: faker.string.uuid(), answer: "yes" as const, answeredBy: null },
      { userId: faker.string.uuid(), answer: "no" as const, answeredBy: null },
      { userId: faker.string.uuid(), answer: "yes" as const, answeredBy: null },
    ];

    expect(yesCount(rsvps)).toBe(2);
  });
});
