import { describe, expect, test } from "vitest";

import { canCloseRequest, followUpState, keptFollowUp } from "./status";

describe("keptFollowUp", () => {
  const requestedAt = "2027-02-01";

  test.for([
    { followUpOn: "2027-02-15", until: "2027-05-01", kept: "2027-02-15" },
    { followUpOn: "2027-02-15", until: "2027-02-12", kept: "2027-02-12" },
    { followUpOn: "2026-06-11", until: "2027-06-11", kept: requestedAt },
    { followUpOn: null, until: "2027-05-01", kept: null },
  ])(
    "keeps a follow-up on $followUpOn for a gig until $until at $kept",
    ({ followUpOn, until, kept }) => {
      expect(keptFollowUp(followUpOn, { requestedAt, until })).toBe(kept);
    },
  );

  test("caps a follow-up of a gig without a request at its last day", () => {
    const kept = keptFollowUp("2027-02-15", { requestedAt: null, until: "2027-02-12" });

    expect(kept).toBe("2027-02-12");
  });
});

describe("canCloseRequest", () => {
  test.for([
    { status: "requested", requestedAt: "2027-01-04", allowed: true },
    { status: "pending", requestedAt: "2027-01-04", allowed: true },
    { status: "pending", requestedAt: null, allowed: false },
    { status: "confirmed", requestedAt: "2027-01-04", allowed: false },
    { status: "declined", requestedAt: "2027-01-04", allowed: false },
  ] as const)(
    "closes a $status gig requested on $requestedAt as a request: $allowed",
    ({ status, requestedAt, allowed }) => {
      expect(canCloseRequest({ status, requestedAt })).toBe(allowed);
    },
  );
});

describe("followUpState", () => {
  const today = "2027-02-10";
  const date = "2027-05-01";

  test.for([
    {
      status: "requested",
      requestedAt: "2027-02-01",
      followUpOn: "2027-02-15",
      expected: { kind: "later", on: "2027-02-15" },
    },
    {
      status: "requested",
      requestedAt: "2027-02-01",
      followUpOn: "2027-02-10",
      expected: { kind: "due", days: 0 },
    },
    {
      status: "requested",
      requestedAt: "2027-02-01",
      followUpOn: "2027-02-06",
      expected: { kind: "due", days: 4 },
    },
    {
      status: "requested",
      requestedAt: "2027-01-14",
      followUpOn: "2027-02-06",
      expected: { kind: "due", days: 4 },
    },
    {
      status: "requested",
      requestedAt: "2027-01-13",
      followUpOn: "2027-02-06",
      expected: { kind: "stale", weeks: 4 },
    },
    {
      status: "requested",
      requestedAt: "2026-12-30",
      followUpOn: "2027-03-01",
      expected: { kind: "later", on: "2027-03-01" },
    },
    {
      status: "requested",
      requestedAt: "2026-12-30",
      followUpOn: null,
      expected: { kind: "stale", weeks: 6 },
    },
    { status: "requested", requestedAt: "2027-02-01", followUpOn: null, expected: null },
    { status: "pending", requestedAt: "2027-01-01", followUpOn: "2027-02-06", expected: null },
    { status: "declined", requestedAt: "2027-01-01", followUpOn: "2027-02-06", expected: null },
  ] as const)(
    "gives a $status gig requested on $requestedAt with follow-up $followUpOn the state $expected",
    ({ status, requestedAt, followUpOn, expected }) => {
      const state = followUpState({ status, requestedAt, followUpOn, date }, today);

      expect(state).toStrictEqual(expected);
    },
  );

  test("gives a request whose date has passed no follow-up", () => {
    const gig = {
      status: "requested",
      requestedAt: "2026-12-01",
      followUpOn: "2027-01-01",
    } as const;

    const state = followUpState({ ...gig, date: "2027-02-09" }, today);

    expect(state).toBeNull();
  });

  test("keeps following up an open-date request until its last possible day", () => {
    const gig = {
      status: "requested",
      requestedAt: "2027-02-01",
      followUpOn: "2027-02-05",
      date: "2027-02-08",
      openUntil: today,
    } as const;

    const state = followUpState(gig, today);

    expect(state?.kind).toBe("due");
  });
});
