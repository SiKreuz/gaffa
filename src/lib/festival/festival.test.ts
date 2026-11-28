import { describe, expect, test } from "vitest";

import {
  festivalDays,
  festivalLabel,
  festivalsByYear,
  festivalYear,
  isPastFestival,
} from "./festival";

describe("festival", () => {
  test.for([
    {
      startDate: "2027-06-11",
      endDate: "2027-06-13",
      expected: ["2027-06-11", "2027-06-12", "2027-06-13"],
    },
    { startDate: "2027-06-11", endDate: "2027-06-11", expected: ["2027-06-11"] },
    { startDate: "2027-12-31", endDate: "2028-01-01", expected: ["2027-12-31", "2028-01-01"] },
    { startDate: "2027-06-13", endDate: "2027-06-11", expected: [] },
    { startDate: "", endDate: "2027-06-11", expected: [] },
  ])("lists the days from $startDate to $endDate", ({ startDate, endDate, expected }) => {
    const days = festivalDays({ startDate, endDate });

    expect(days).toStrictEqual(expected);
  });

  test("takes the year from the first day", () => {
    const year = festivalYear({ startDate: "2027-12-31" });

    expect(year).toBe(2027);
  });

  test("names a festival with its year", () => {
    const label = festivalLabel({ name: "Waldrock", startDate: "2027-06-11" });

    expect(label).toBe("Waldrock 2027");
  });

  test.for([
    { today: "2027-06-13", expected: false },
    { today: "2027-06-14", expected: true },
  ])("counts a festival as past from the day after its last ($today)", ({ today, expected }) => {
    const past = isPastFestival({ endDate: "2027-06-13" }, today);

    expect(past).toBe(expected);
  });
});

describe("festivalsByYear", () => {
  test("groups festivals by year, latest year first, days ascending", () => {
    const later = { id: "b", startDate: "2027-08-01" };
    const earlier = { id: "a", startDate: "2027-06-11" };
    const lastYear = { id: "c", startDate: "2026-06-12" };

    const groups = festivalsByYear([lastYear, later, earlier]);

    expect(groups).toStrictEqual([
      { year: 2027, festivals: [earlier, later] },
      { year: 2026, festivals: [lastYear] },
    ]);
  });
});
