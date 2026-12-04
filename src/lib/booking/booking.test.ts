import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { buildBookingOption } from "#lib/testing/bookingFixtures.js";
import {
  buildContact,
  buildGigContact,
  buildGigRequest,
  buildMember,
} from "#lib/testing/fixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import {
  availabilityOf,
  bookerOf,
  canFollowUp,
  contactLabel,
  contactsOf,
  counterpart,
  filledDates,
  pickedName,
  requestContact,
  requestStart,
  requestTitle,
  showsRequest,
  venueMaySayYes,
  venueYesDefault,
  withdrawnByDefault,
} from "./booking";

describe("counterpart", () => {
  const act = { id: fakeId("act"), name: "Mondfabrik" };
  const venue = { name: "Halle 7", city: "Leipzig" };

  test.for([
    { to: "act", act, venue, expected: { kind: "act", name: "Mondfabrik" } },
    { to: "act", act, venue: null, expected: { kind: "act", name: "Mondfabrik" } },
    { to: "act", act: null, venue, expected: { kind: "act", name: "Sommerfest" } },
    { to: "venue", act: null, venue, expected: { kind: "venue", name: "Halle 7" } },
    { to: "venue", act, venue, expected: { kind: "venue", name: "Halle 7" } },
    { to: "venue", act: null, venue: null, expected: { kind: "venue", name: "Sommerfest" } },
    { to: "festival", act: null, venue, expected: { kind: "festival", name: "Waldrock 2027" } },
  ] as const)("is $expected when the $to was asked", ({ expected, ...asked }) => {
    const festival = { name: "Waldrock 2027" };
    const side = counterpart({ ...asked, festival, title: "Sommerfest" });

    expect(side).toStrictEqual(expected);
  });
});

describe("requestTitle", () => {
  const act = { name: "Mondfabrik" };
  const venue = { name: "Halle 7" };

  test.for([
    { title: "Kneipenfestival", act, venue, expected: "Kneipenfestival" },
    { title: "", act, venue, expected: "Support Mondfabrik" },
    { title: "", act, venue: null, expected: "Support Mondfabrik" },
    { title: "", act: null, venue, expected: "Halle 7" },
  ])("names '$title' with act $act and venue $venue $expected", ({ expected, ...request }) => {
    expect(requestTitle(request)).toBe(expected);
  });
});

describe("requestStart", () => {
  test.for([
    { weeks: 2, date: "2027-03-14", followUpOn: "2026-12-05" },
    { weeks: 1, date: "2027-03-14", followUpOn: "2026-11-28" },
    { weeks: 4, date: "2026-12-01", followUpOn: "2026-12-01" },
  ])("follows up $weeks weeks out before $date on $followUpOn", ({ weeks, date, followUpOn }) => {
    const start = requestStart({ today: "2026-11-21", date, weeks });

    expect(start).toStrictEqual({ requestedAt: "2026-11-21", followUpOn });
  });
});

describe("filledDates", () => {
  test("leaves out rows without a date, even with a venue", () => {
    const venueId = fakeId("venue");
    const rows = [
      { date: "2027-03-14", venueId },
      { date: "", venueId },
      { date: "2027-03-21", venueId: null },
    ];

    const filled = filledDates(rows);

    expect(filled).toStrictEqual([
      { date: "2027-03-14", venueId },
      { date: "2027-03-21", venueId: null },
    ]);
  });
});

describe("bookerOf", () => {
  test("picks the contact who books", () => {
    const booker = buildContact({ roles: ["onSite", "booker"] });

    const contact = bookerOf([buildContact({ roles: ["tech"] }), booker]);

    expect(contact).toBe(booker);
  });

  test("picks nobody when no contact books", () => {
    const contact = bookerOf([buildContact({ roles: ["tech"] })]);

    expect(contact).toBeUndefined();
  });
});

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

describe("venueYesDefault", () => {
  test.for([
    { total: 5, open: [], out: [], expected: "confirm" },
    { total: 5, open: ["Max"], out: [], expected: "offer" },
    { total: 5, open: [], out: ["Lea"], expected: "offer" },
    { total: 0, open: [], out: [], expected: "offer" },
  ])(
    "suggests $expected with $total members, $open open and $out out",
    ({ total, open, out, expected }) => {
      const next = venueYesDefault({ total, open, out });

      expect(next).toBe(expected);
    },
  );
});

describe("withdrawnByDefault", () => {
  const options = [buildBookingOption(), buildBookingOption()];

  test("withdraws the other options when the gig gets confirmed", () => {
    const ids = withdrawnByDefault("confirm", options);

    expect(ids).toStrictEqual(options.map((option) => option.id));
  });

  test("withdraws nothing when the band still decides", () => {
    expect(withdrawnByDefault("offer", options)).toStrictEqual([]);
  });
});

describe("venueMaySayYes", () => {
  const today = "2027-02-10";

  test.for([
    { status: "requested", date: "2027-02-10", expected: true },
    { status: "requested", date: "2027-02-09", expected: false },
    { status: "pending", date: "2027-03-01", expected: false },
    { status: "declined", date: "2027-03-01", expected: false },
  ] as const)(
    "lets a $status gig on $date take the venue's yes: $expected",
    ({ status, date, expected }) => {
      const allowed = venueMaySayYes({ status, date }, today);

      expect(allowed).toBe(expected);
    },
  );
});

describe("requestTitle for a long band name", () => {
  test("stays within the 200 characters a gig name may have", () => {
    const title = requestTitle({ title: "", act: { name: "x".repeat(200) }, venue: null });

    expect(title).toHaveLength(200);
    expect(title.startsWith("Support x")).toBe(true);
  });
});

describe("contactsOf", () => {
  const venueId = fakeId("venue");
  const actId = fakeId("act");
  const atVenue = buildContact({ owners: [{ kind: "venue", id: venueId }] });
  const withBand = buildContact({ owners: [{ kind: "act", id: actId }] });
  const contacts = [atVenue, withBand];

  test.for([
    { owner: { kind: "venue", id: venueId }, expected: [atVenue] },
    { owner: { kind: "act", id: actId }, expected: [withBand] },
    { owner: null, expected: [] },
  ] as const)("keeps the contacts of the asked venue or band", ({ owner, expected }) => {
    const asked = contactsOf(contacts, owner);

    expect(asked).toStrictEqual(expected);
  });
});

describe("contactLabel", () => {
  test("names the contact followed by its roles", () => {
    const contact = buildContact({ roles: ["booker", "tech"] });

    const label = contactLabel(contact, (role) => role.toUpperCase());

    expect(label).toBe(`${contact.name} · BOOKER · TECH`);
  });

  test("names a contact without roles by name only", () => {
    const contact = buildContact({ roles: [] });

    const label = contactLabel(contact, (role) => role);

    expect(label).toBe(contact.name);
  });
});

describe("pickedName", () => {
  const known = { id: fakeId("act"), name: faker.music.artist() };
  const created = { id: fakeId("act"), name: faker.music.artist() };

  test.for([
    { what: "a known act", picked: known.id, expected: known.name },
    { what: "a created act", picked: created.id, expected: created.name },
    { what: "no pick", picked: null, expected: undefined },
    { what: "an unknown id", picked: fakeId("act"), expected: undefined },
  ])("names $what", ({ picked, expected }) => {
    const name = pickedName([known], [created], picked);

    expect(name).toBe(expected);
  });
});
