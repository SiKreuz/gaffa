import { describe, expect, test } from "vitest";

import { buildGigChoice, buildPerson, buildTour } from "#lib/testing/financeFixtures.js";
import { fakeId } from "#lib/testing/ids.js";
import { buildInvoice, buildShareLine } from "#lib/testing/invoiceFixtures.js";

import {
  invoiceAmount,
  invoiceDone,
  invoiceable,
  mayWithdraw,
  scopeCounts,
  scopeName,
  shareState,
  shareSummary,
  sumOf,
  uninvoicedByPerson,
  unpaidTotals,
} from "./invoice";

const at = new Date("2026-11-30T10:00:00Z");
const invoiceId = fakeId("invoice");

describe("shareState", () => {
  test.for([
    ["open", null, null],
    ["invoiced", invoiceId, null],
    ["paid", invoiceId, at],
    ["paid", null, at],
  ] as const)("is %s for invoice %o and paid %o", ([state, onInvoice, paidAt]) => {
    expect(shareState(buildShareLine({ invoiceId: onInvoice, paidAt }))).toBe(state);
  });
});

describe("invoiceable", () => {
  test.for([
    ["an open share", 120, null, null, true],
    ["a share of 0,00", 0, null, null, false],
    ["a share on an invoice", 120, invoiceId, null, false],
    ["a paid share", 120, null, at, false],
  ] as const)("says whether %s can go on an invoice", ([, amount, onInvoice, paidAt, result]) => {
    expect(invoiceable(buildShareLine({ amount, invoiceId: onInvoice, paidAt }))).toBe(result);
  });
});

describe("sums", () => {
  test("adds amounts in whole cents", () => {
    expect(sumOf([{ amount: 0.1 }, { amount: 0.2 }, { amount: 100.35 }])).toBe(100.65);
  });

  test("totals an invoice from its shares", () => {
    const invoice = buildInvoice({
      shares: [buildShareLine({ amount: 219.3 }), buildShareLine({ amount: 180.7 })],
    });

    expect(invoiceAmount(invoice)).toBe(400);
  });
});

describe("invoice checks", () => {
  test.for([
    ["no check", null, null, null, true, false],
    ["filed only", at, null, null, false, false],
    ["settled only", null, null, at, false, false],
    ["all three", at, at, at, false, true],
  ] as const)("with %s: withdraw %s, done %s", ([, filedAt, bookedAt, settledAt, may, done]) => {
    const invoice = buildInvoice({ filedAt, bookedAt, settledAt });

    expect([mayWithdraw(invoice), invoiceDone(invoice)]).toStrictEqual([may, done]);
  });
});

describe("shareSummary", () => {
  test("sums what is not invoiced yet and what waits for payout", () => {
    const summary = shareSummary([
      buildShareLine({ amount: 300 }),
      buildShareLine({ amount: 200 }),
      buildShareLine({ amount: 0 }),
      buildShareLine({ amount: 400, invoiceId }),
      buildShareLine({ amount: 50, invoiceId, paidAt: at }),
    ]);

    expect(summary).toStrictEqual({ open: 500, openCount: 2, waiting: 400 });
  });
});

describe("unpaidTotals", () => {
  test("sums the unpaid shares, invoiced or not, and counts their people", () => {
    const lena = buildPerson();

    const totals = unpaidTotals([
      buildShareLine({ person: lena, amount: 100 }),
      buildShareLine({ person: lena, amount: 50.5, invoiceId }),
      buildShareLine({ amount: 20 }),
      buildShareLine({ amount: 0 }),
      buildShareLine({ amount: 70, paidAt: at }),
    ]);

    expect(totals).toStrictEqual({ amount: 170.5, people: 2 });
  });
});

describe("uninvoicedByPerson", () => {
  test("sums the invoiceable shares per person, sorted by name", () => {
    const anna = buildPerson({ name: "Anna" });
    const jonas = buildPerson({ name: "Jonas" });

    const people = uninvoicedByPerson([
      buildShareLine({ person: jonas, amount: 250 }),
      buildShareLine({ person: anna, amount: 80 }),
      buildShareLine({ person: jonas, amount: 150 }),
      buildShareLine({ person: anna, amount: 30, invoiceId }),
    ]);

    expect(people).toStrictEqual([
      { person: anna, amount: 80 },
      { person: jonas, amount: 400 },
    ]);
  });
});

describe("scopes", () => {
  test("names a gig by its place and a tour by its name, and counts both", () => {
    const gig = buildShareLine({
      scope: { kind: "gig", gig: buildGigChoice({ venue: { name: "Werk 2", city: "Leipzig" } }) },
    });
    const tour = buildShareLine({ scope: { kind: "tour", tour: buildTour({ name: "Herbst" }) } });

    expect([
      scopeName(gig.scope),
      scopeName(tour.scope),
      scopeCounts([gig, gig, tour]),
    ]).toStrictEqual(["Werk 2, Leipzig", "Herbst", { gigs: 2, tours: 1 }]);
  });
});
