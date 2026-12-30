import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { buildGigSummary } from "#lib/testing/fixtures.js";

import {
  calendarMonth,
  calendarGigs,
  calendarSearch,
  dayTime,
  gigLabel,
  gigsByDate,
  initialDay,
  monthGrid,
  shiftMonth,
  webcalUrl,
} from "./calendar";

describe("webcalUrl", () => {
  test.for([
    {
      feed: "https://gigs.example.org/calendar/abc.ics",
      expected: "webcal://gigs.example.org/calendar/abc.ics",
    },
    {
      feed: "http://localhost:5173/calendar/abc.ics",
      expected: "webcal://localhost:5173/calendar/abc.ics",
    },
  ])("turns $feed into a webcal link", ({ feed, expected }) => {
    const url = webcalUrl(feed);

    expect(url).toBe(expected);
  });
});

describe("calendarMonth", () => {
  test.for([
    { param: "2026-11", expected: "2026-11" },
    { param: "2027-01", expected: "2027-01" },
    { param: null, expected: "2026-10" },
    { param: "", expected: "2026-10" },
    { param: "2026-13", expected: "2026-10" },
    { param: "2026-1", expected: "2026-10" },
    { param: "November", expected: "2026-10" },
    { param: "9999-11", expected: "9999-11" },
    { param: "9999-12", expected: "2026-10" },
    { param: "0000-01", expected: "2026-10" },
  ])("reads the month param $param", ({ param, expected }) => {
    const month = calendarMonth(param, "2026-10-28");

    expect(month).toBe(expected);
  });
});

describe("calendarSearch", () => {
  test.for([
    { month: "2026-11", expected: "?month=2026-11" },
    { month: null, expected: "" },
  ])("builds the search for month $month", ({ month, expected }) => {
    const search = calendarSearch(month);

    expect(search).toBe(expected);
  });
});

describe("shiftMonth", () => {
  test.for([
    { month: "2026-11", delta: 1, expected: "2026-12" },
    { month: "2026-12", delta: 1, expected: "2027-01" },
    { month: "2026-01", delta: -1, expected: "2025-12" },
    { month: "2026-05", delta: -14, expected: "2025-03" },
  ])("shifts $month by $delta", ({ month, delta, expected }) => {
    const shifted = shiftMonth(month, delta);

    expect(shifted).toBe(expected);
  });
});

describe("monthGrid", () => {
  test("starts on the Monday before the first and ends on the Sunday after the last", () => {
    const weeks = monthGrid("2026-11");

    expect(weeks).toHaveLength(6);
    expect(weeks[0]?.[0]).toStrictEqual({ date: "2026-10-26", inMonth: false });
    expect(weeks[0]?.[6]).toStrictEqual({ date: "2026-11-01", inMonth: true });
    expect(weeks.at(-1)?.at(-1)).toStrictEqual({ date: "2026-12-06", inMonth: false });
  });

  test("adds no padding when the month starts on a Monday and ends on a Sunday", () => {
    const weeks = monthGrid("2021-02");

    expect(weeks).toHaveLength(4);
    expect(weeks.flat().every((day) => day.inMonth)).toBe(true);
  });

  test("puts seven consecutive days in each week", () => {
    const days = monthGrid("2026-10").flat();

    expect(days.map((day) => day.date).slice(0, 8)).toStrictEqual([
      "2026-09-28",
      "2026-09-29",
      "2026-09-30",
      "2026-10-01",
      "2026-10-02",
      "2026-10-03",
      "2026-10-04",
      "2026-10-05",
    ]);
    expect(days).toHaveLength(35);
  });
});

describe("gigsByDate", () => {
  test("groups gigs by their date, keeping their order", () => {
    const first = buildGigSummary({ date: "2026-11-21" });
    const second = buildGigSummary({ date: "2026-11-21" });
    const other = buildGigSummary({ date: "2026-11-14" });

    const byDate = gigsByDate([first, other, second]);

    expect(byDate.get("2026-11-21")).toStrictEqual([first, second]);
    expect(byDate.get("2026-11-14")).toStrictEqual([other]);
  });

  test("puts an open-date request on each day it may still fall on", () => {
    const open = buildGigSummary({ date: "2027-06-11", openUntil: "2027-06-13" });

    const byDate = gigsByDate([open]);

    expect([...byDate.keys()]).toStrictEqual(["2027-06-11", "2027-06-12", "2027-06-13"]);
  });

  test("puts a gig on the last day of the year 9999 on that day only", () => {
    const gig = buildGigSummary({ date: "9999-12-31" });

    const byDate = gigsByDate([gig]);

    expect([...byDate]).toStrictEqual([["9999-12-31", [gig]]]);
  });
});

describe("calendarGigs", () => {
  test("keeps requests and drops declined gigs", () => {
    const requested = buildGigSummary({ status: "requested" });
    const pending = buildGigSummary({ status: "pending" });
    const cancelled = buildGigSummary({ status: "cancelled" });
    const declined = buildGigSummary({ status: "declined" });

    const shown = calendarGigs([requested, pending, cancelled, declined]);

    expect(shown).toStrictEqual([requested, pending, cancelled]);
  });
});

describe("gigLabel", () => {
  test("joins the title and the venue", () => {
    const gig = buildGigSummary();

    const label = gigLabel(gig);

    expect(label).toBe(`${gig.title} · ${gig.venue?.name}`);
  });

  test("shows the title alone without a venue", () => {
    const gig = buildGigSummary({ venue: null });

    const label = gigLabel(gig);

    expect(label).toBe(gig.title);
  });

  test("shows the title alone when it is the venue name", () => {
    const name = faker.company.name();
    const gig = buildGigSummary({ title: name, venue: { name, city: faker.location.city() } });

    const label = gigLabel(gig);

    expect(label).toBe(name);
  });
});

describe("initialDay", () => {
  test.for([
    {
      name: "today in the shown month",
      month: "2026-11",
      dates: ["2026-11-14"],
      expected: "2026-11-05",
    },
    {
      name: "the first gig day otherwise",
      month: "2026-12",
      dates: ["2026-12-09", "2026-12-20"],
      expected: "2026-12-09",
    },
    {
      name: "the first of the month without gigs",
      month: "2026-12",
      dates: [],
      expected: "2026-12-01",
    },
  ])("picks $name", ({ month, dates, expected }) => {
    const day = initialDay(month, "2026-11-05", dates);

    expect(day).toBe(expected);
  });
});

const time = () => faker.date.anytime().toISOString().slice(11, 16);

describe("dayTime", () => {
  test("shows the departure first", () => {
    const departure = time();

    const shown = dayTime({ departure, getIn: time(), showTime: time() });

    expect(shown).toStrictEqual({ kind: "departure", time: departure });
  });

  test("falls back to the get-in, then the show", () => {
    const getIn = time();
    const showTime = time();

    expect(dayTime({ departure: "", getIn, showTime })).toStrictEqual({
      kind: "getin",
      time: getIn,
    });
    expect(dayTime({ departure: "", getIn: "", showTime })).toStrictEqual({
      kind: "show",
      time: showTime,
    });
  });

  test("returns null without any time", () => {
    const shown = dayTime({ departure: "", getIn: "", showTime: "" });

    expect(shown).toBeNull();
  });
});
