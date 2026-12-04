import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { fakeId } from "#lib/testing/ids.js";

import { everyoneIn, rsvpMarker, withAnswer, yesCount } from "./rsvp";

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
      status: "pending",
      myRsvp: null,
      expected: "open",
    },
    { name: "an open gig today", date: today, status: "pending", myRsvp: null, expected: "open" },
    {
      name: "an open request",
      date: upcoming,
      status: "requested",
      myRsvp: null,
      expected: "open",
    },
    {
      name: "a Zusage on a request",
      date: upcoming,
      status: "requested",
      myRsvp: "yes",
      expected: "yes",
    },
    {
      name: "a Zusage on a past gig",
      date: past,
      status: "confirmed",
      myRsvp: "yes",
      expected: "yes",
    },
    { name: "an open past gig", date: past, status: "confirmed", myRsvp: null, expected: null },
    { name: "a cancelled gig", date: upcoming, status: "cancelled", myRsvp: "yes", expected: null },
    { name: "a declined gig", date: upcoming, status: "declined", myRsvp: "yes", expected: null },
  ] as const)("marks $name as $expected", ({ date, status, myRsvp, expected }) => {
    expect(rsvpMarker({ date, status, myRsvp }, today)).toBe(expected);
  });
});

describe("withAnswer", () => {
  const [me, other] = [fakeId("user"), fakeId("user")];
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
      { userId: fakeId("user"), answer: "yes" as const, answeredBy: null },
      { userId: fakeId("user"), answer: "no" as const, answeredBy: null },
      { userId: fakeId("user"), answer: "yes" as const, answeredBy: null },
    ];

    expect(yesCount(rsvps)).toBe(2);
  });
});

describe("everyoneIn", () => {
  test.for([
    { yes: 4, total: 4, expected: true },
    { yes: 3, total: 4, expected: false },
    { yes: 0, total: 0, expected: false },
  ])("says $yes of $total is everyone: $expected", ({ yes, total, expected }) => {
    expect(everyoneIn({ yes, total })).toBe(expected);
  });
});
