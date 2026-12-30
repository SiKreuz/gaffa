import { describe, expect, test } from "vitest";

import { buildFestivalSummary } from "#lib/testing/festivalFixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import {
  announcesGig,
  answerByFor,
  festivalsFor,
  keptForStage,
  mayBeAnnounced,
  newGigCount,
  newGigHome,
  plannedDates,
  refusesAnswerBy,
} from "./newGig";

const today = "2027-02-10";
const festival = { startDate: "2027-06-11", endDate: "2027-06-13" };
const other = { startDate: "2027-07-01", endDate: "2027-07-02" };
const row = (date: string) => ({ date, venueId: null });
const venueId = fakeId("venue");

describe("plannedDates", () => {
  test("lists the filled dates of a venue gig in order", () => {
    const dates = plannedDates({
      to: "venue",
      dates: [row("2027-05-08"), row(""), row("2027-05-01")],
      days: [],
      festival: undefined,
    });

    expect(dates).toStrictEqual(["2027-05-01", "2027-05-08"]);
  });

  test("keeps only the picked days of the festival now chosen", () => {
    const dates = plannedDates({
      to: "festival",
      dates: [],
      days: ["2027-06-13", "2027-07-01", "2027-06-11"],
      festival,
    });

    expect(dates).toStrictEqual(["2027-06-11", "2027-06-13"]);
  });
});

describe("newGigCount", () => {
  test.for([
    { stage: "requested", to: "festival", days: [], expected: 1 },
    { stage: "pending", to: "festival", days: ["2027-06-11", "2027-07-01"], expected: 1 },
    { stage: "requested", to: "venue", days: [], expected: 0 },
  ] as const)(
    "counts $expected gigs for a $stage gig with $to",
    ({ stage, to, days, expected }) => {
      const count = newGigCount({ stage, to, dates: [row("")], days, festival });

      expect(count).toBe(expected);
    },
  );
});

describe("keptForStage", () => {
  test("keeps the first filled date and the earliest valid day of a fixed gig", () => {
    const kept = keptForStage({
      stage: "confirmed",
      to: "venue",
      dates: [row(""), { date: "2027-05-08", venueId }, row("2027-05-09")],
      days: ["2027-07-01", "2027-06-12", "2027-06-11"],
      festival,
    });

    expect(kept).toStrictEqual({
      dates: [{ date: "2027-05-08", venueId }],
      days: ["2027-06-11"],
    });
  });

  test("keeps every date of an offer", () => {
    const dates = [row("2027-05-08"), row("2027-05-09")];

    const kept = keptForStage({ stage: "pending", to: "venue", dates, days: [], festival });

    expect(kept.dates).toStrictEqual(dates);
  });

  test("leaves a fixed gig without a date one empty row", () => {
    const kept = keptForStage({
      stage: "confirmed",
      to: "venue",
      dates: [row("")],
      days: [],
      festival: other,
    });

    expect(kept).toStrictEqual({ dates: [row("")], days: [] });
  });
});

describe("festivalsFor", () => {
  const past = buildFestivalSummary({ startDate: "2026-06-11", endDate: "2026-06-13" });
  const coming = buildFestivalSummary(festival);

  test.for([
    { stage: "requested", expected: [coming] },
    { stage: "pending", expected: [coming] },
    { stage: "confirmed", expected: [past, coming] },
  ] as const)("offers a $stage gig only fitting festivals", ({ stage, expected }) => {
    const choices = festivalsFor(stage, [past, coming], today);

    expect(choices).toStrictEqual(expected);
  });
});

describe("announcesGig", () => {
  test.for([
    { stage: "requested", date: "2027-05-01", expected: false },
    { stage: "pending", date: "2027-05-01", expected: true },
    { stage: "confirmed", date: "2027-05-01", expected: true },
    { stage: "confirmed", date: "2026-05-01", expected: false },
    { stage: "confirmed", date: today, expected: true },
  ] as const)("announces a $stage gig on $date: $expected", ({ stage, date, expected }) => {
    const announces = announcesGig({ stage, dates: [row(date)] }, today);

    expect(announces).toBe(expected);
  });
});

describe("mayBeAnnounced", () => {
  test.for([
    { dates: [], expected: true },
    { dates: ["2027-02-09"], expected: false },
    { dates: [today], expected: true },
    { dates: ["2027-02-09", "2027-05-01"], expected: true },
  ])("says $expected for a draft on $dates", ({ dates, expected }) => {
    const draft = {
      to: "venue",
      dates: dates.map((date) => row(date)),
      days: [],
      festival: undefined,
    } as const;

    expect(mayBeAnnounced(draft, today)).toBe(expected);
  });
});

describe("refusesAnswerBy", () => {
  test.for([
    { answerBy: null, expected: false },
    { answerBy: "2027-02-09", expected: true },
    { answerBy: today, expected: false },
  ])("refuses the answer-by date $answerBy: $expected", ({ answerBy, expected }) => {
    expect(refusesAnswerBy({ answerBy }, today)).toBe(expected);
  });
});

describe("answerByFor", () => {
  test.for([
    { chosen: null, first: "2027-05-01", expected: "2027-02-24" },
    { chosen: "2027-03-01", first: "2027-05-01", expected: "2027-03-01" },
    { chosen: "2027-06-01", first: "2027-05-01", expected: "2027-02-24" },
    { chosen: "2027-03-01", first: "", expected: "2027-03-01" },
  ])("answers by $expected when $chosen was picked", ({ chosen, first, expected }) => {
    const answerBy = answerByFor({ chosen, first, today, answerDays: 14 });

    expect(answerBy).toBe(expected);
  });
});

describe("newGigHome", () => {
  test.for([
    { stage: "requested", expected: "/booking" },
    { stage: "pending", expected: "/" },
    { stage: "confirmed", expected: "/" },
  ] as const)("sends a $stage gig back to $expected", ({ stage, expected }) => {
    expect(newGigHome(stage)).toBe(expected);
  });
});
