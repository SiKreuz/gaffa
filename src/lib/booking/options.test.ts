import { describe, expect, test } from "vitest";

import { buildBookingOption } from "#lib/testing/bookingFixtures.js";

import {
  bookingOptions,
  bookingSearch,
  closedRequests,
  filterCounts,
  followUpDue,
  onOtherDays,
  optionMoney,
  optionPlace,
  parseBookingQuery,
  sameDateOptions,
  timeUntil,
} from "./options";
import type { BookingQuery } from "./options";

const today = "2027-02-10";
const optionDate = "2027-03-14";
const requestedAt = "2027-02-01";

const defaults: BookingQuery = { filter: "all", grouping: "date", closed: false };

describe("bookingOptions", () => {
  test("groups open options by date, earliest first", () => {
    const late = buildBookingOption({ date: "2027-04-10", status: "pending" });
    const early = buildBookingOption({ date: "2027-03-14", venue: { name: "Club", city: "" } });
    const sameDay = buildBookingOption({ date: "2027-03-14", venue: { name: "Halle", city: "" } });

    const groups = bookingOptions([late, early, sameDay], today, defaults);

    expect(groups.map((group) => group.date)).toStrictEqual(["2027-03-14", "2027-04-10"]);
    expect(groups[0]?.options).toStrictEqual([early, sameDay]);
  });

  test("leaves out past, confirmed and closed gigs", () => {
    const open = buildBookingOption({ date: "2027-03-14" });
    const past = buildBookingOption({ date: "2027-02-09" });
    const confirmed = buildBookingOption({ date: "2027-03-20", status: "confirmed" });
    const closed = buildBookingOption({ date: "2027-03-21", status: "declined" });

    const groups = bookingOptions([open, past, confirmed, closed], today, defaults);

    expect(groups.flatMap((group) => group.options)).toStrictEqual([open]);
  });

  test("names the gig already confirmed on a date", () => {
    const option = buildBookingOption({ date: "2027-04-10" });
    const confirmed = buildBookingOption({ date: "2027-04-10", status: "confirmed" });

    const [group] = bookingOptions([option, confirmed], today, defaults);

    expect(group?.confirmed).toStrictEqual({ id: confirmed.id, title: confirmed.title });
  });

  test("keeps venues of the same name in different cities apart", () => {
    const leipzig = buildBookingOption({
      date: optionDate,
      venue: { name: "Zollhaus", city: "Leipzig" },
    });
    const bremen = buildBookingOption({
      date: optionDate,
      venue: { name: "Zollhaus", city: "Bremen" },
    });

    const groups = bookingOptions([leipzig, bremen], today, { filter: "all", grouping: "venue" });

    expect(groups.map((group) => group.options)).toHaveLength(2);
  });

  test("keeps a gig without a venue out of a venue of the same name", () => {
    const venue = buildBookingOption({ date: optionDate, venue: { name: "Zollhaus", city: "" } });
    const titled = buildBookingOption({ date: optionDate, venue: null, title: "Zollhaus" });

    const groups = bookingOptions([venue, titled], today, { filter: "all", grouping: "venue" });

    expect(groups.map((group) => group.title)).toStrictEqual(["Zollhaus", "Zollhaus"]);
  });

  test("groups by venue name", () => {
    const first = buildBookingOption({ date: "2027-03-14", venue: { name: "Zollhaus", city: "" } });
    const second = buildBookingOption({ date: "2027-03-21", venue: { name: "Halle 7", city: "" } });
    const again = buildBookingOption({ date: "2027-04-01", venue: { name: "Zollhaus", city: "" } });

    const groups = bookingOptions([first, second, again], today, {
      ...defaults,
      grouping: "venue",
    });

    expect(groups.map((group) => group.venue?.name)).toStrictEqual(["Halle 7", "Zollhaus"]);
    expect(groups[1]?.options).toStrictEqual([first, again]);
  });

  test.for([
    { filter: "requested", shown: ["due", "later"] },
    { filter: "pending", shown: ["offer"] },
    { filter: "due", shown: ["due"] },
  ] as const)("shows only $filter options", ({ filter, shown }) => {
    const options = {
      due: buildBookingOption({ date: "2027-03-14", followUpOn: "2027-02-08", requestedAt }),
      later: buildBookingOption({ date: "2027-03-15", followUpOn: "2027-02-20", requestedAt }),
      offer: buildBookingOption({ date: "2027-03-16", status: "pending" }),
    };

    const groups = bookingOptions(Object.values(options), today, { ...defaults, filter });

    expect(groups.flatMap((group) => group.options)).toStrictEqual(
      shown.map((key) => options[key]),
    );
  });
});

describe("filterCounts", () => {
  test("counts the open options per filter", () => {
    const options = [
      buildBookingOption({ date: "2027-03-14", followUpOn: "2027-02-10", requestedAt }),
      buildBookingOption({ date: "2027-03-14", followUpOn: "2027-02-11", requestedAt }),
      buildBookingOption({ date: "2027-03-14", status: "pending" }),
      buildBookingOption({ date: "2027-03-14", status: "confirmed" }),
    ];

    const counts = filterCounts(options, today);

    expect(counts).toStrictEqual({ all: 3, requested: 2, pending: 1, due: 1 });
  });
});

describe("followUpDue", () => {
  test.for([
    { requestedAt, followUpOn: "2027-02-10", due: true },
    { requestedAt, followUpOn: "2027-02-11", due: false },
    { requestedAt: "2027-01-01", followUpOn: "2027-02-01", due: true },
    { requestedAt: "2027-01-01", followUpOn: null, due: false },
  ])(
    "calls a request from $requestedAt with a follow-up on $followUpOn due: $due",
    ({ due, ...dates }) => {
      const option = buildBookingOption({ date: "2027-03-14", ...dates });

      expect(followUpDue(option, today)).toBe(due);
    },
  );
});

describe("closedRequests", () => {
  test("lists closed requests, newest date first, and counts withdrawn ones apart", () => {
    const older = buildBookingOption({
      date: "2027-01-10",
      status: "declined",
      outcome: "venueDeclined",
    });
    const newer = buildBookingOption({
      date: "2027-03-10",
      status: "declined",
      outcome: "noAnswer",
    });
    const withdrawn = buildBookingOption({
      date: "2027-02-10",
      status: "declined",
      outcome: "withdrawn",
    });
    const open = buildBookingOption();

    const closed = closedRequests([older, newer, withdrawn, open]);

    expect(closed).toStrictEqual({ options: [newer, withdrawn, older], declined: 2, withdrawn: 1 });
  });

  test("skips declined gigs nobody requested", () => {
    const offer = buildBookingOption({ status: "declined", requestedAt: null });

    expect(closedRequests([offer]).options).toStrictEqual([]);
  });

  test("lists a withdrawn offer nobody requested", () => {
    const offer = buildBookingOption({
      status: "declined",
      requestedAt: null,
      outcome: "withdrawn",
    });

    expect(closedRequests([offer])).toStrictEqual({ options: [offer], declined: 0, withdrawn: 1 });
  });
});

describe("sameDateOptions", () => {
  test("finds the other open options on the same date", () => {
    const gig = buildBookingOption({ date: "2027-03-14" });
    const other = buildBookingOption({ date: "2027-03-14", status: "pending" });
    const options = [
      gig,
      other,
      buildBookingOption({ date: "2027-03-15" }),
      buildBookingOption({ date: "2027-03-14", status: "confirmed" }),
      buildBookingOption({ date: "2027-03-14", status: "declined" }),
    ];

    const same = sameDateOptions(options, gig);

    expect(same).toStrictEqual([other]);
  });
});

describe("onOtherDays", () => {
  test.for([
    { option: ["2027-03-14", null], gig: ["2027-03-14", null], expected: false },
    { option: ["2027-07-03", null], gig: ["2027-07-02", "2027-07-11"], expected: true },
    { option: ["2027-07-02", null], gig: ["2027-07-02", "2027-07-11"], expected: true },
    { option: ["2027-07-02", "2027-07-11"], gig: ["2027-07-02", "2027-07-11"], expected: false },
    { option: ["2027-07-02", "2027-07-04"], gig: ["2027-07-02", null], expected: true },
  ] as const)(
    "says $option lies on other days than $gig: $expected",
    ({ option, gig, expected }) => {
      const other = onOtherDays(
        { date: option[0], openUntil: option[1] },
        { date: gig[0], openUntil: gig[1] },
      );

      expect(other).toBe(expected);
    },
  );
});

describe("optionMoney", () => {
  test.for([
    { status: "pending", dealType: "fixedFee", fee: 1400, net: 1100, kind: "fixed", amount: 1400 },
    {
      status: "requested",
      dealType: "fixedFee",
      fee: 1500,
      net: 1150,
      kind: "estimate",
      amount: 1150,
    },
    {
      status: "pending",
      dealType: "fixedFee",
      fee: null,
      net: null,
      kind: "estimate",
      amount: null,
    },
    { status: "requested", dealType: "doorDeal", fee: null, net: 640, kind: "door", amount: 640 },
  ] as const)("shows a $status $dealType as $kind $amount", ({ kind, amount, ...option }) => {
    const money = optionMoney(buildBookingOption(option));

    expect(money).toStrictEqual({ kind, amount });
  });
});

describe("timeUntil", () => {
  test.for([
    { days: -2, expected: { unit: "running", count: 0 } },
    { days: 0, expected: { unit: "day", count: 0 } },
    { days: 6, expected: { unit: "day", count: 6 } },
    { days: 7, expected: { unit: "week", count: 1 } },
    { days: 115, expected: { unit: "week", count: 16 } },
  ] as const)("says $days days are $expected.count $expected.unit", ({ days, expected }) => {
    const date = new Date(Date.UTC(2027, 1, 10 + days)).toISOString().slice(0, 10);

    expect(timeUntil(date, today)).toStrictEqual(expected);
  });
});

describe("parseBookingQuery", () => {
  test("falls back to the defaults", () => {
    expect(parseBookingQuery(new URLSearchParams("filter=maybe&group=x"))).toStrictEqual(defaults);
  });

  test("reads every param", () => {
    const query = parseBookingQuery(new URLSearchParams("filter=due&group=venue&closed=1"));

    expect(query).toStrictEqual({ filter: "due", grouping: "venue", closed: true });
  });
});

describe("bookingSearch", () => {
  test.for<[string, Partial<BookingQuery>, string]>([
    ["nothing for the defaults", {}, ""],
    ["the filter", { filter: "pending" }, "?filter=pending"],
    [
      "everything",
      { filter: "due", grouping: "venue", closed: true },
      "?filter=due&group=venue&closed=1",
    ],
  ])("writes %s", ([, patch, expected]) => {
    expect(bookingSearch({ ...defaults, ...patch })).toBe(expected);
  });
});

describe("optionPlace", () => {
  test.for([
    { venue: { name: "Halle 7", city: "Leipzig" }, place: "Halle 7 · Leipzig" },
    { venue: { name: "Halle 7", city: "" }, place: "Halle 7" },
    { venue: null, place: "Sommerfest" },
  ])("names $venue as $place", ({ venue, place }) => {
    expect(optionPlace({ venue, title: "Sommerfest" })).toBe(place);
  });
});
