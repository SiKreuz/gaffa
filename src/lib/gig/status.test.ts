import { describe, expect, test } from "vitest";

import type { UserId } from "#lib/ids.js";
import { buildMember } from "#lib/testing/fixtures.js";

import {
  canCancel,
  canChange,
  displayStatus,
  nextFollowUp,
  reopenedStatus,
  requestState,
  shiftAnswerBy,
  suggestion,
} from "./status";

describe("displayStatus", () => {
  const today = "2027-05-10";
  const past = "2027-05-09";

  test.for([
    { status: "requested", date: past, invoiceStatus: "paid", expected: "requested" },
    { status: "pending", date: past, invoiceStatus: "paid", expected: "pending" },
    { status: "confirmed", date: today, invoiceStatus: "paid", expected: "confirmed" },
    { status: "confirmed", date: past, invoiceStatus: "open", expected: "played" },
    { status: "confirmed", date: past, invoiceStatus: "invoiced", expected: "played" },
    { status: "confirmed", date: past, invoiceStatus: "paid", expected: "settled" },
    { status: "declined", date: past, invoiceStatus: "paid", expected: "declined" },
    { status: "cancelled", date: past, invoiceStatus: "paid", expected: "cancelled" },
  ] as const)(
    "shows a $status gig on $date with a $invoiceStatus invoice as $expected",
    ({ status, date, invoiceStatus, expected }) => {
      const shown = displayStatus({ status, date, invoiceStatus, dealType: "fixedFee" }, today);

      expect(shown).toBe(expected);
    },
  );

  test.for([
    { dealType: "donation", date: past, expected: "settled" },
    { dealType: "unpaid", date: past, expected: "settled" },
    { dealType: "unpaid", date: today, expected: "confirmed" },
    { dealType: "venueRental", date: past, expected: "played" },
  ] as const)(
    "shows a confirmed $dealType gig on $date with nothing paid as $expected",
    ({ dealType, date, expected }) => {
      const shown = displayStatus(
        { status: "confirmed", date, invoiceStatus: "open", dealType },
        today,
      );

      expect(shown).toBe(expected);
    },
  );

  test("shows a past gig without money data as played", () => {
    const shown = displayStatus({ status: "confirmed", date: past }, today);

    expect(shown).toBe("played");
  });
});

describe("canChange", () => {
  test.for([
    { from: "requested", to: "pending", allowed: true },
    { from: "requested", to: "confirmed", allowed: false },
    { from: "requested", to: "declined", allowed: true },
    { from: "requested", to: "cancelled", allowed: false },
    { from: "pending", to: "requested", allowed: false },
    { from: "pending", to: "confirmed", allowed: true },
    { from: "pending", to: "declined", allowed: true },
    { from: "pending", to: "cancelled", allowed: false },
    { from: "confirmed", to: "cancelled", allowed: true },
    { from: "confirmed", to: "declined", allowed: false },
    { from: "confirmed", to: "pending", allowed: false },
    { from: "declined", to: "pending", allowed: true },
    { from: "declined", to: "requested", allowed: true },
    { from: "declined", to: "confirmed", allowed: false },
    { from: "confirmed", to: "requested", allowed: false },
    { from: "cancelled", to: "confirmed", allowed: true },
    { from: "cancelled", to: "pending", allowed: false },
  ] as const)("lets a $from gig become $to: $allowed", ({ from, to, allowed }) => {
    const result = canChange(from, to);

    expect(result).toBe(allowed);
  });
});

describe("reopenedStatus", () => {
  const accepted = new Date("2027-01-10T10:00:00Z");

  test.for([
    { status: "declined", requestedAt: null, venueAcceptedAt: null, expected: "pending" },
    { status: "declined", requestedAt: "2027-01-04", venueAcceptedAt: null, expected: "requested" },
    {
      status: "declined",
      requestedAt: "2027-01-04",
      venueAcceptedAt: accepted,
      expected: "pending",
    },
    { status: "cancelled", requestedAt: null, venueAcceptedAt: null, expected: "confirmed" },
    {
      status: "cancelled",
      requestedAt: "2027-01-04",
      venueAcceptedAt: accepted,
      expected: "confirmed",
    },
    { status: "requested", requestedAt: "2027-01-04", venueAcceptedAt: null, expected: undefined },
    { status: "pending", requestedAt: null, venueAcceptedAt: null, expected: undefined },
    { status: "confirmed", requestedAt: null, venueAcceptedAt: null, expected: undefined },
  ] as const)(
    "reopens a $status gig requested on $requestedAt, accepted $venueAcceptedAt, as $expected",
    ({ status, requestedAt, venueAcceptedAt, expected }) => {
      const reopened = reopenedStatus({ status, requestedAt, venueAcceptedAt });

      expect(reopened).toBe(expected);
    },
  );
});

describe("canCancel", () => {
  const today = "2027-05-10";

  test.for([
    { status: "confirmed", date: today, expected: true },
    { status: "confirmed", date: "2027-05-09", expected: false },
    { status: "pending", date: today, expected: false },
    { status: "cancelled", date: today, expected: false },
  ] as const)(
    "offers to cancel a $status gig on $date: $expected",
    ({ status, date, expected }) => {
      const result = canCancel({ status, date }, today);

      expect(result).toBe(expected);
    },
  );
});

const said = (member: { id: UserId }, answer: "yes" | "no") => ({ userId: member.id, answer });

describe("suggestion", () => {
  const [lena, mara, tim] = [buildMember(), buildMember(), buildMember()];
  const members = [lena, mara, tim];

  test("suggests confirming when everyone is in", () => {
    const result = suggestion(members, [said(lena, "yes"), said(mara, "yes"), said(tim, "yes")]);

    expect(result).toStrictEqual({ kind: "allIn" });
  });

  test("names who cannot make it, even while others are still open", () => {
    const result = suggestion(members, [said(lena, "yes"), said(mara, "no"), said(tim, "no")]);

    expect(result).toStrictEqual({ kind: "out", names: [mara.name, tim.name] });
  });

  test("lets a no win over open answers", () => {
    const result = suggestion(members, [said(mara, "no")]);

    expect(result).toStrictEqual({ kind: "out", names: [mara.name] });
  });

  test("names who has not answered yet", () => {
    const result = suggestion(members, [said(lena, "yes")]);

    expect(result).toStrictEqual({ kind: "waiting", names: [mara.name, tim.name] });
  });
});

describe("requestState", () => {
  const today = "2027-05-10";

  test("has no request state for an open request without an answer-by date", () => {
    const state = requestState({ status: "pending", date: "2027-06-12", answerBy: null }, today);

    expect(state).toBeNull();
  });

  test.for(["requested", "confirmed", "declined", "cancelled"] as const)(
    "has no request state when %s",
    (status) => {
      const state = requestState({ status, date: "2027-04-01", answerBy: "2027-03-01" }, today);

      expect(state).toBeNull();
    },
  );

  test.for([
    {
      date: "2027-06-12",
      answerBy: "2027-05-24",
      expected: { kind: "open", answerBy: "2027-05-24", daysLeft: 14 },
    },
    {
      date: "2027-06-12",
      answerBy: "2027-05-10",
      expected: { kind: "open", answerBy: "2027-05-10", daysLeft: 0 },
    },
    {
      date: "2027-06-12",
      answerBy: "2027-05-09",
      expected: { kind: "overdue", answerBy: "2027-05-09" },
    },
    {
      date: "2027-05-10",
      answerBy: "2027-05-09",
      expected: { kind: "overdue", answerBy: "2027-05-09" },
    },
    { date: "2027-05-09", answerBy: "2027-05-01", expected: { kind: "undecided" } },
    { date: "2027-05-09", answerBy: null, expected: { kind: "undecided" } },
  ] as const)(
    "reports a request for $date answered by $answerBy as $expected.kind",
    ({ date, answerBy, expected }) => {
      const state = requestState({ status: "pending", date, answerBy }, today);

      expect(state).toStrictEqual(expected);
    },
  );
});

describe("shiftAnswerBy", () => {
  test.for([
    { current: "2027-05-20", days: 3, expected: "2027-05-23" },
    { current: "2027-05-20", days: 7, expected: "2027-05-27" },
    { current: "2027-05-10", days: 3, expected: "2027-05-13" },
    { current: "2027-05-01", days: 7, expected: "2027-05-17" },
    { current: "", days: 3, expected: "2027-05-13" },
    { current: "2027-06-10", days: 7, expected: "2027-06-12" },
  ])("moves $current by $days days to $expected", ({ current, days, expected }) => {
    const answerBy = shiftAnswerBy({ current, today: "2027-05-10", gigDate: "2027-06-12" }, days);

    expect(answerBy).toBe(expected);
  });
});

describe("nextFollowUp", () => {
  test.for([
    { current: "2027-05-12", gigDate: "2027-06-12", expected: "2027-05-19" },
    { current: "2027-05-08", gigDate: "2027-06-12", expected: "2027-05-17" },
    { current: "2027-05-12", gigDate: "2027-05-15", expected: "2027-05-15" },
    { current: "2027-05-08", gigDate: "2027-05-10", expected: null },
    { current: "2027-05-08", gigDate: "2027-05-01", expected: null },
  ])("moves $current before a gig on $gigDate to $expected", ({ current, gigDate, expected }) => {
    const followUpOn = nextFollowUp({ current, today: "2027-05-10", gigDate });

    expect(followUpOn).toBe(expected);
  });
});
