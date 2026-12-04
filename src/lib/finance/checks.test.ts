import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { buildLedgerEntry, buildPerson } from "#lib/testing/financeFixtures.js";
import { buildInvoice } from "#lib/testing/invoiceFixtures.js";

import {
  applies,
  bulkChange,
  changesBooking,
  checkKinds,
  checksFor,
  doneOnceTicked,
  isDone,
  settledLabel,
  stepsOf,
  storedPayLater,
} from "./checks";

const at = new Date("2026-11-20T10:00:00Z");
const lena = buildPerson();
const allChecks = { filedAt: at, bookedAt: at, settledAt: at };

describe("settledLabel", () => {
  test.for([
    ["an expense paid out of pocket", "expense", lena, "refund"],
    ["cash a person holds", "income", lena, "payin"],
    ["income on the band account", "income", null, "received"],
    ["an expense from the band account", "expense", null, null],
  ] as const)("names the settled check of %s", ([, direction, heldBy, label]) => {
    expect(settledLabel(buildLedgerEntry({ direction, heldBy }))).toBe(label);
  });

  test("names the settled check of a band-account expense to pay later 'paid'", () => {
    expect(settledLabel(buildLedgerEntry({ direction: "expense", payLater: true }))).toBe("paid");
  });
});

describe("storedPayLater", () => {
  test.for([
    ["a band-account expense to pay later", "expense", null, true, true],
    ["a band-account expense already paid", "expense", null, false, false],
    ["band-account income", "income", null, true, false],
    ["an expense a person paid", "expense", lena.id, true, false],
  ] as const)("stores pay later for %s: %s", ([, direction, heldById, payLater, stored]) => {
    expect(storedPayLater({ direction, heldById, payLater })).toBe(stored);
  });
});

describe("applies", () => {
  test.for([
    ["filed", "expense", null, true],
    ["booked", "expense", null, true],
    ["settled", "expense", null, false],
    ["settled", "income", null, true],
    ["settled", "expense", lena, true],
  ] as const)("applies %s to an %s held by %o: %s", ([check, direction, heldBy, result]) => {
    expect(applies(buildLedgerEntry({ direction, heldBy }), check)).toBe(result);
  });
});

describe("isDone", () => {
  test.for([
    ["nothing ticked", "expense", lena, {}, false],
    ["filed and booked but not paid back", "expense", lena, { filedAt: at, bookedAt: at }, false],
    ["all three ticked", "expense", lena, allChecks, true],
    [
      "a band-account expense filed and booked",
      "expense",
      null,
      { filedAt: at, bookedAt: at },
      true,
    ],
    ["band-account income not received", "income", null, { filedAt: at, bookedAt: at }, false],
    ["band-account income received", "income", null, allChecks, true],
  ] as const)("is done with %s: %s", ([, direction, heldBy, stamps, done]) => {
    expect(isDone(buildLedgerEntry({ direction, heldBy, ...stamps }))).toBe(done);
  });

  test.for([
    ["filed and booked but not paid", { filedAt: at, bookedAt: at }, false],
    ["paid", allChecks, true],
  ] as const)("is done for a band-account expense to pay later %s: %s", ([, stamps, done]) => {
    expect(isDone(buildLedgerEntry({ direction: "expense", payLater: true, ...stamps }))).toBe(
      done,
    );
  });
});

describe("doneOnceTicked", () => {
  test.for([
    ["the last check of a band-account expense", "expense", null, { filedAt: at }, "booked", true],
    [
      "the last check of a paid-back expense",
      "expense",
      lena,
      { filedAt: at, bookedAt: at },
      "settled",
      true,
    ],
    ["one of two missing checks", "expense", lena, { filedAt: at }, "booked", false],
    ["a check that is already set", "income", null, { filedAt: at, bookedAt: at }, "filed", false],
  ] as const)("is done after ticking %s: %s", ([, direction, heldBy, stamps, check, done]) => {
    const entry = buildLedgerEntry({ direction, heldBy, ...stamps });

    expect(doneOnceTicked(entry, check, checksFor(entry))).toBe(done);
  });

  test.for([
    ["the last open check", "settled", at, at, null, true],
    ["a check while another is open", "filed", null, null, null, false],
    ["the first of three", "booked", null, null, null, false],
    ["a check that is already set", "settled", at, at, at, false],
  ] as const)(
    "is done for an invoice after ticking %s: %s",
    ([, check, filedAt, bookedAt, settledAt, done]) => {
      const invoice = buildInvoice({ filedAt, bookedAt, settledAt });

      expect(doneOnceTicked(invoice, check, checkKinds)).toBe(done);
    },
  );
});

describe("stepsOf", () => {
  test("counts the checks that apply and those set", () => {
    const entries = [
      buildLedgerEntry({ direction: "expense", heldBy: lena, filedAt: at }),
      buildLedgerEntry({ direction: "expense", heldBy: null, filedAt: at, bookedAt: at }),
      buildLedgerEntry({ direction: "income", heldBy: null, settledAt: at }),
    ];

    expect(stepsOf(entries)).toStrictEqual({ done: 4, total: 8 });
  });
});

describe("changesBooking", () => {
  const before = {
    amount: 84.2,
    date: "2026-11-20",
    category: "travel",
    direction: "expense",
  } as const;

  test.for([
    ["nothing", {}, false],
    ["the amount", { amount: 84.21 }, true],
    ["the date", { date: "2026-11-21" }, true],
    ["the category", { category: "gear" }, true],
    ["the direction", { direction: "income" }, true],
  ] as const)("sees a change of %s: %s", ([, change, changed]) => {
    expect(changesBooking(before, { ...before, ...change })).toBe(changed);
  });
});

describe("bulkChange", () => {
  const open = buildLedgerEntry({ direction: "expense", heldBy: lena });
  const filed = buildLedgerEntry({ direction: "expense", heldBy: null, filedAt: at });
  const band = buildLedgerEntry({ direction: "expense", heldBy: null });

  test("ticks the entries still open where the check applies", () => {
    const change = bulkChange([open, filed, band], "filed");

    expect(change).toStrictEqual({ on: true, ids: [open.id, band.id] });
  });

  test("skips entries the check does not apply to", () => {
    const change = bulkChange([open, band], "settled");

    expect(change).toStrictEqual({ on: true, ids: [open.id] });
  });

  test("clears the check once every entry has it", () => {
    const both = [filed, buildLedgerEntry({ filedAt: faker.date.recent() })];

    const change = bulkChange(both, "filed");

    expect(change).toStrictEqual({ on: false, ids: both.map((entry) => entry.id) });
  });
});
