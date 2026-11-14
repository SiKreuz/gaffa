import { describe, expect, test } from "vitest";

import { buildMember } from "#lib/testing/fixtures.js";

import { canCancel, canChange, displayStatus, reopenedStatus, suggestion } from "./status";

describe("displayStatus", () => {
  const today = "2027-05-10";
  const past = "2027-05-09";

  test.for([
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
      const shown = displayStatus({ status, date, invoiceStatus }, today);

      expect(shown).toBe(expected);
    },
  );
});

describe("canChange", () => {
  test.for([
    { from: "pending", to: "confirmed", allowed: true },
    { from: "pending", to: "declined", allowed: true },
    { from: "pending", to: "cancelled", allowed: false },
    { from: "confirmed", to: "cancelled", allowed: true },
    { from: "confirmed", to: "declined", allowed: false },
    { from: "confirmed", to: "pending", allowed: false },
    { from: "declined", to: "pending", allowed: true },
    { from: "declined", to: "confirmed", allowed: false },
    { from: "cancelled", to: "confirmed", allowed: true },
    { from: "cancelled", to: "pending", allowed: false },
  ] as const)("lets a $from gig become $to: $allowed", ({ from, to, allowed }) => {
    const result = canChange(from, to);

    expect(result).toBe(allowed);
  });
});

describe("reopenedStatus", () => {
  test.for([
    { status: "declined", expected: "pending" },
    { status: "cancelled", expected: "confirmed" },
    { status: "pending", expected: undefined },
    { status: "confirmed", expected: undefined },
  ] as const)("reopens a $status gig as $expected", ({ status, expected }) => {
    const reopened = reopenedStatus(status);

    expect(reopened).toBe(expected);
  });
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

const said = (member: { id: string }, answer: "yes" | "no") => ({ userId: member.id, answer });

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
