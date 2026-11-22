import { describe, expect, test } from "vitest";

import { buildGigContact, buildGigRequest, buildMember } from "#lib/testing/fixtures.js";

import { availabilityOf, canFollowUp, requestContact, showsRequest } from "./booking";

describe("requestContact", () => {
  test("picks the contact who books", () => {
    const first = buildGigContact({ roles: [] });
    const booker = buildGigContact({ roles: ["booker"] });

    const contact = requestContact([first, booker]);

    expect(contact).toBe(booker);
  });

  test("finds nobody when no contact books", () => {
    const first = buildGigContact({ roles: ["tech"] });
    const second = buildGigContact({ roles: [] });

    const contact = requestContact([first, second]);

    expect(contact).toBeNull();
  });

  test("finds nobody without contacts", () => {
    expect(requestContact([])).toBeNull();
  });
});

describe("showsRequest", () => {
  const venueToldAt = new Date("2027-02-01T10:00:00Z");

  test.for([
    { status: "requested", outcome: null, told: null, shown: true },
    { status: "pending", outcome: null, told: null, shown: false },
    { status: "confirmed", outcome: null, told: null, shown: false },
    { status: "declined", outcome: "withdrawn", told: null, shown: true },
    { status: "declined", outcome: "withdrawn", told: venueToldAt, shown: false },
    { status: "declined", outcome: "venueDeclined", told: null, shown: false },
    { status: "declined", outcome: "noAnswer", told: null, shown: false },
  ] as const)(
    "shows a $status request ended as $outcome, venue told $told: $shown",
    ({ status, outcome, told, shown }) => {
      const request = buildGigRequest({ outcome, venueToldAt: told });

      expect(showsRequest({ status, request })).toBe(shown);
    },
  );

  test("shows nothing for a gig nobody requested", () => {
    expect(showsRequest({ status: "requested", request: null })).toBe(false);
  });
});

describe("canFollowUp", () => {
  test.for([
    { status: "requested", date: "2027-05-11", allowed: true },
    { status: "requested", date: "2027-05-10", allowed: true },
    { status: "requested", date: "2027-05-09", allowed: false },
    { status: "pending", date: "2027-05-11", allowed: false },
  ] as const)("follows up a $status request on $date: $allowed", ({ status, date, allowed }) => {
    expect(canFollowUp({ status, date }, "2027-05-10")).toBe(allowed);
  });
});

describe("availabilityOf", () => {
  test("counts the yes answers and names who is open or out", () => {
    const [yes, no, open] = [buildMember(), buildMember(), buildMember()];
    const rsvps = [
      { userId: yes.id, answer: "yes" },
      { userId: no.id, answer: "no" },
    ] as const;

    const availability = availabilityOf([yes, no, open], rsvps);

    expect(availability).toStrictEqual({
      yes: 1,
      answered: 2,
      total: 3,
      open: [open.name],
      out: [no.name],
    });
  });
});
