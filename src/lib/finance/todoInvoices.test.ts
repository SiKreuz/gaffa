import { describe, expect, test } from "vitest";

import {
  buildGigChoice,
  buildPerson,
  buildTodoEntry,
  onGig,
} from "#lib/testing/financeFixtures.js";
import { buildInvoice, buildShareLine } from "#lib/testing/invoiceFixtures.js";

import { todoGroups } from "./todo";
import {
  invoiceStats,
  invoicesOf,
  openInvoiceCount,
  todoItems,
  withInvoiceStats,
} from "./todoInvoices";

const at = new Date("2026-11-30T10:00:00Z");

describe("todoItems", () => {
  const entries = [
    buildTodoEntry({ scope: onGig(buildGigChoice({ date: "2026-11-20" })), tour: null }),
  ];
  const invoice = buildInvoice({ createdAt: new Date("2026-11-10T10:00:00Z") });
  const finished = buildInvoice({
    createdAt: new Date("2026-10-01T10:00:00Z"),
    filedAt: at,
    bookedAt: at,
    settledAt: at,
  });

  test("sorts invoices by upload date between the other groups, done ones last", () => {
    const items = todoItems(todoGroups(entries), [finished, invoice], null);

    expect(items.map((item) => [item.kind, item.date, item.done])).toStrictEqual([
      ["invoice", "2026-11-10", false],
      ["gig", "2026-11-20", false],
      ["invoice", "2026-10-01", true],
    ]);
  });

  test.for([
    ["entries", ["gig"]],
    ["invoices", ["invoice"]],
  ] as const)("keeps only %s", ([kind, kinds]) => {
    const items = todoItems(todoGroups(entries), [invoice], kind);

    expect(items.map((item) => item.kind)).toStrictEqual(kinds);
  });
});

describe("invoice figures", () => {
  test("counts open checks and sums what is still to pay out", () => {
    const invoices = [
      buildInvoice({ shares: [buildShareLine({ amount: 250.5 })] }),
      buildInvoice({ filedAt: at, shares: [buildShareLine({ amount: 49.5 })] }),
      buildInvoice({ filedAt: at, bookedAt: at, settledAt: at }),
    ];

    expect([invoiceStats(invoices), openInvoiceCount(invoices)]).toStrictEqual([
      { unfiled: 1, unbooked: 2, unsettled: 2, payOut: 300 },
      2,
    ]);
  });

  test("keeps the invoices of one person", () => {
    const lena = buildPerson();
    const hers = buildInvoice({ person: lena });

    expect(invoicesOf([buildInvoice(), hers], lena.id)).toStrictEqual([hers]);
  });
});

describe("withInvoiceStats", () => {
  test("adds the invoices to the counts and keeps shares apart from expenses", () => {
    const stats = { unfiled: 2, unbooked: 1, unsettled: 1, owed: 10.1, toPay: 150 };

    const sum = withInvoiceStats(stats, [
      buildInvoice({ shares: [buildShareLine({ amount: 0.2 })] }),
    ]);

    expect(sum).toStrictEqual({
      unfiled: 3,
      unbooked: 2,
      unsettled: 2,
      owed: 10.1,
      toPay: 150,
      payOut: 0.2,
    });
  });
});
