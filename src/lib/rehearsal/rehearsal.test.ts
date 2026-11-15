import { describe, expect, test } from "vitest";

import { buildRehearsal } from "#lib/testing/rehearsalFixtures.js";

import {
  endBefore,
  fillUntil,
  openCount,
  previewDates,
  seriesDates,
  splitByDate,
} from "./rehearsal";

describe("openCount", () => {
  const today = "2026-11-14";

  test("counts upcoming, not cancelled rehearsals the member has not answered", () => {
    const rehearsals = [
      buildRehearsal({ date: today }),
      buildRehearsal({ date: "2026-11-20", rsvps: [{ userId: "other", answer: "yes" }] }),
      buildRehearsal({ date: "2026-11-21", rsvps: [{ userId: "me", answer: "no" }] }),
      buildRehearsal({ date: "2026-11-13" }),
      buildRehearsal({ date: "2026-11-22", cancelled: true }),
    ];

    const count = openCount(rehearsals, "me", today);

    expect(count).toBe(2);
  });
});

describe("seriesDates", () => {
  test.for([
    {
      name: "starts on from when it is the weekday",
      series: { weekday: "tue", from: "2026-11-17", until: "2026-12-01" },
      expected: ["2026-11-17", "2026-11-24", "2026-12-01"],
    },
    {
      name: "starts on the next matching day after from",
      series: { weekday: "tue", from: "2026-11-14", until: "2026-11-30" },
      expected: ["2026-11-17", "2026-11-24"],
    },
    {
      name: "runs across the turn of the year",
      series: { weekday: "sun", from: "2026-12-25", until: "2027-01-10" },
      expected: ["2026-12-27", "2027-01-03", "2027-01-10"],
    },
    {
      name: "is empty when no matching day lies in the range",
      series: { weekday: "mon", from: "2026-11-17", until: "2026-11-22" },
      expected: [],
    },
    {
      name: "is empty when until lies before from",
      series: { weekday: "tue", from: "2026-11-24", until: "2026-11-17" },
      expected: [],
    },
  ] as const)("$name", ({ series, expected }) => {
    const dates = seriesDates(series);

    expect(dates).toStrictEqual(expected);
  });
});

describe("fillUntil", () => {
  test.for([
    { name: "reaches 84 days ahead without an end", until: null, expected: "2027-02-06" },
    {
      name: "reaches 84 days ahead before a later end",
      until: "2027-06-01",
      expected: "2027-02-06",
    },
    { name: "stops at an earlier end", until: "2026-12-24", expected: "2026-12-24" },
  ])("$name", ({ until, expected }) => {
    const last = fillUntil("2026-11-14", until);

    expect(last).toBe(expected);
  });
});

describe("endBefore", () => {
  test.for([
    { date: "2026-11-24", expected: "2026-11-23" },
    { date: "2027-01-01", expected: "2026-12-31" },
  ])("ends a series before $date on $expected", ({ date, expected }) => {
    const until = endBefore(date);

    expect(until).toBe(expected);
  });
});

describe("previewDates", () => {
  test.for([
    {
      name: "shows the first dates of a series without an end and says there are more",
      until: null,
      expected: { dates: ["2026-11-17", "2026-11-24", "2026-12-01"], more: true },
    },
    {
      name: "shows every date when the series ends within the count",
      until: "2026-11-24",
      expected: { dates: ["2026-11-17", "2026-11-24"], more: false },
    },
    {
      name: "says there are more when the end lies beyond the count",
      until: "2026-12-08",
      expected: { dates: ["2026-11-17", "2026-11-24", "2026-12-01"], more: true },
    },
    {
      name: "shows exactly the count without more when the end is the last shown date",
      until: "2026-12-01",
      expected: { dates: ["2026-11-17", "2026-11-24", "2026-12-01"], more: false },
    },
  ] as const)("$name", ({ until, expected }) => {
    const preview = previewDates({ weekday: "tue", from: "2026-11-14", until }, 3);

    expect(preview).toStrictEqual(expected);
  });
});

describe("splitByDate", () => {
  const today = "2026-11-14";

  test("puts today and later into upcoming, earliest first", () => {
    const later = buildRehearsal({ date: "2026-11-24" });
    const onToday = buildRehearsal({ date: today });
    const sooner = buildRehearsal({ date: "2026-11-17" });

    const { upcoming } = splitByDate([later, onToday, sooner], today);

    expect(upcoming).toStrictEqual([onToday, sooner, later]);
  });

  test("puts earlier dates into past, latest first", () => {
    const older = buildRehearsal({ date: "2026-10-01" });
    const yesterday = buildRehearsal({ date: "2026-11-13" });

    const { past } = splitByDate([older, yesterday], today);

    expect(past).toStrictEqual([yesterday, older]);
  });

  test("orders rehearsals on the same day by start time", () => {
    const evening = buildRehearsal({ date: today, start: "19:00" });
    const morning = buildRehearsal({ date: today, start: "10:00" });

    const { upcoming } = splitByDate([evening, morning], today);

    expect(upcoming).toStrictEqual([morning, evening]);
  });
});
