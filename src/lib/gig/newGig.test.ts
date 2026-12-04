import { describe, expect, test } from "vitest";

import { fakeId } from "#lib/testing/ids.js";

import { dealColumns, newGigErrors, newGigQuery, refusesPastDate, stageColumns } from "./newGig";

const userId = fakeId("user");
const tourId = fakeId("tour");
const today = "2027-02-10";
const creator = { userId, today };

describe("stageColumns", () => {
  test("starts a request today with a follow-up and no tour", () => {
    const columns = stageColumns(
      { stage: "requested", to: "act", followUpWeeks: 1, answerBy: null, tourId: null },
      creator,
      "2027-05-01",
    );

    expect(columns).toStrictEqual({
      status: "requested",
      answerBy: null,
      requestedById: userId,
      requestTo: "act",
      requestedAt: today,
      followUpOn: "2027-02-17",
    });
  });

  test.for([
    { stage: "pending", answerBy: "2027-03-01" },
    { stage: "confirmed", answerBy: null },
  ] as const)("keeps the tour and answer-by date of a $stage gig", ({ stage, answerBy }) => {
    const columns = stageColumns(
      { stage, to: "venue", followUpWeeks: 2, answerBy, tourId },
      creator,
      "2027-05-01",
    );

    expect(columns).toStrictEqual({ status: stage, answerBy, tourId });
  });
});

describe("dealColumns", () => {
  test.for([
    { dealType: "fixedFee", expected: { fee: 800, doorPercent: null, rent: null } },
    { dealType: "doorDeal", expected: { fee: null, doorPercent: 70, rent: null } },
    { dealType: "versus", expected: { fee: 800, doorPercent: 70, rent: null } },
    { dealType: "venueRental", expected: { fee: null, doorPercent: null, rent: 450 } },
    { dealType: "unpaid", expected: { fee: null, doorPercent: null, rent: null } },
  ] as const)("keeps only the terms a $dealType deal uses", ({ dealType, expected }) => {
    const columns = dealColumns({ dealType, fee: 800, doorPercent: 70, rent: 450 });

    expect(columns).toStrictEqual({ dealType, ...expected });
  });
});

describe("refusesPastDate", () => {
  test.for([
    { stage: "requested", date: "2027-02-09", refused: true },
    { stage: "pending", date: "2027-02-09", refused: true },
    { stage: "confirmed", date: "2027-02-09", refused: false },
    { stage: "pending", date: today, refused: false },
  ] as const)("refuses $date for a $stage gig: $refused", ({ stage, date, refused }) => {
    const refuses = refusesPastDate({ stage, dates: [{ date, venueId: null }] }, today);

    expect(refuses).toBe(refused);
  });
});

describe("newGigQuery", () => {
  test.for([
    { query: "", expected: { stage: "pending", to: "venue" } },
    { query: "stage=requested&with=act", expected: { stage: "requested", to: "act" } },
    { query: "stage=cancelled&with=promoter", expected: { stage: "pending", to: "venue" } },
  ] as const)("reads ?$query as $expected", ({ query, expected }) => {
    const parsed = newGigQuery(new URLSearchParams(query));

    expect(parsed).toStrictEqual(expected);
  });
});

describe("newGigErrors", () => {
  test.for([
    { refusal: "pastDate", to: "venue", expected: { dates: "pastDate" } },
    { refusal: "unknownVenue", to: "venue", expected: { venueId: "venueGone" } },
    { refusal: "unknownVenue", to: "act", expected: { dates: "venueGone" } },
    { refusal: "unknownAct", to: "act", expected: { actId: "actGone" } },
    { refusal: "unknownFestival", to: "festival", expected: { festivalId: "festivalGone" } },
    { refusal: "festivalOver", to: "festival", expected: { festivalId: "festivalOver" } },
    { refusal: "dayOutsideFestival", to: "festival", expected: { dates: "dayOutsideFestival" } },
    { refusal: "unknownTour", to: "venue", expected: { tourId: "tourGone" } },
    { refusal: "tourSettled", to: "venue", expected: { tourId: "tourSettled" } },
    { refusal: "foreignContact", to: "venue", expected: { contactId: "contactNotAtVenue" } },
    { refusal: "foreignContact", to: "act", expected: { contactId: "contactNotWithAct" } },
    { refusal: "foreignContact", to: "festival", expected: { contactId: "contactNotAtFestival" } },
  ] as const)("puts $refusal for a gig with a $to on $expected", ({ refusal, to, expected }) => {
    const errors = newGigErrors(refusal, to);

    expect(errors).toStrictEqual(expected);
  });
});
