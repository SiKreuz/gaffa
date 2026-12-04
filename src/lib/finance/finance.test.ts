import { describe, expect, test } from "vitest";

import { buildGigChoice, buildLedgerEntry, buildPerson } from "#lib/testing/financeFixtures.js";
import { buildGigDeal, buildGigDetail, buildSettings } from "#lib/testing/fixtures.js";
import { buildSupportAct } from "#lib/testing/gigFixtures.js";

import {
  bookedAmount,
  defaultDirection,
  entryTotals,
  expectedFor,
  gigPlace,
  payerChoices,
  receiptCategories,
  receiptDraft,
  settlementComparison,
} from "./finance";

const income = (amount: number, category: "fee" | "merch" | "buyout" = "fee") =>
  buildLedgerEntry({ direction: "income", category, amount });
const expense = (
  amount: number,
  category: "travel" | "support" | "rent" | "catering" | "merch" | "other" = "travel",
) => buildLedgerEntry({ direction: "expense", category, amount });

describe("entryTotals", () => {
  test("sums odd cents without float drift", () => {
    const totals = entryTotals([income(0.1), income(0.2), expense(0.3), expense(96.4)]);

    expect(totals).toStrictEqual({ income: 0.3, costs: 96.7, result: -96.4 });
  });

  test("is zero without entries", () => {
    expect(entryTotals([])).toStrictEqual({ income: 0, costs: 0, result: 0 });
  });
});

describe("settlementComparison", () => {
  const kabelsalat = [
    income(800),
    income(235, "merch"),
    expense(96.4),
    expense(12),
    expense(51.8),
    expense(38.5, "catering"),
  ];

  test("compares the plan with the entries line by line", () => {
    const { lines } = settlementComparison(
      { income: 800, travel: 142, support: null, rent: null },
      kabelsalat,
    );

    expect(lines).toStrictEqual([
      { key: "fee", expected: 800, actual: 800, difference: 0 },
      { key: "merch", expected: null, actual: 235, difference: 235 },
      { key: "travel", expected: -142, actual: -160.2, difference: -18.2 },
      { key: "catering", expected: null, actual: -38.5, difference: -38.5 },
    ]);
  });

  test("compares the planned with the actual result", () => {
    const { result } = settlementComparison(
      { income: 800, travel: 142, support: null, rent: null },
      kabelsalat,
    );

    expect(result).toStrictEqual({ expected: 658, actual: 836.3, difference: 178.3 });
  });

  test("counts a buyout and a refunded fee on the fee line", () => {
    const entries = [
      income(500),
      income(30, "buyout"),
      buildLedgerEntry({
        direction: "expense",
        category: "fee",
        amount: 0.01,
      }),
    ];

    const { lines } = settlementComparison(
      { income: 530, travel: null, support: null, rent: null },
      entries,
    );

    expect(lines).toStrictEqual([{ key: "fee", expected: 530, actual: 529.99, difference: -0.01 }]);
  });

  test("shows only the planned lines without entries", () => {
    const comparison = settlementComparison(
      { income: 800, travel: 142, support: null, rent: null },
      [],
    );

    expect(comparison).toStrictEqual({
      lines: [
        { key: "fee", expected: 800, actual: 0, difference: -800 },
        { key: "travel", expected: -142, actual: 0, difference: 142 },
      ],
      result: { expected: 658, actual: 0, difference: -658 },
    });
  });

  test("has no planned result while the fee is open", () => {
    const { result } = settlementComparison(
      { income: null, travel: 50, support: null, rent: null },
      [expense(10, "other")],
    );

    expect(result).toStrictEqual({ expected: null, actual: -10, difference: null });
  });

  test("compares the planned support fees with the booked ones", () => {
    const entries = [income(500), expense(99.99, "support"), expense(50.02, "support")];

    const comparison = settlementComparison(
      { income: 500, travel: null, support: 150, rent: null },
      entries,
    );

    expect(comparison).toStrictEqual({
      lines: [
        { key: "fee", expected: 500, actual: 500, difference: 0 },
        { key: "support", expected: -150, actual: -150.01, difference: -0.01 },
      ],
      result: { expected: 350, actual: 349.99, difference: -0.01 },
    });
  });

  test("plans a rented venue's door take on the fee line and the rent on its own", () => {
    const entries = [income(980), expense(300, "rent")];

    const comparison = settlementComparison(
      { income: 650, travel: null, support: null, rent: 300 },
      entries,
    );

    expect(comparison).toStrictEqual({
      lines: [
        { key: "fee", expected: 950, actual: 980, difference: 30 },
        { key: "rent", expected: -300, actual: -300, difference: 0 },
      ],
      result: { expected: 650, actual: 680, difference: 30 },
    });
  });

  test("shows no rent line for a rent of nothing", () => {
    const { lines } = settlementComparison({ income: 500, travel: null, support: null, rent: 0 }, [
      income(500),
    ]);

    expect(lines.map((line) => line.key)).toStrictEqual(["fee"]);
  });

  test("shows no support line without planned or booked support fees", () => {
    const { lines } = settlementComparison({ income: 500, travel: 20, support: null, rent: null }, [
      income(500),
    ]);

    expect(lines.map((line) => line.key)).toStrictEqual(["fee", "travel"]);
  });

  test("counts merch sales and merch costs on one line", () => {
    const { lines } = settlementComparison(
      { income: null, travel: null, support: null, rent: null },
      [income(235.55, "merch"), expense(120.1, "merch")],
    );

    expect(lines).toStrictEqual([
      { key: "merch", expected: null, actual: 115.45, difference: 115.45 },
    ]);
  });
});

describe("expectedFor", () => {
  const settings = buildSettings();

  test("takes the frozen estimate of a played gig", () => {
    const gig = buildGigDetail({
      deal: buildGigDeal({ dealType: "fixedFee", fee: 999 }),
      planned: { income: 800, travel: 142, support: null, rent: 120, people: 4, at: new Date() },
    });

    expect(expectedFor(gig, settings)).toStrictEqual({
      income: 800,
      travel: 142,
      support: null,
      rent: 120,
    });
  });

  test("takes the live estimate before the gig is frozen", () => {
    const gig = buildGigDetail({
      deal: buildGigDeal({ dealType: "fixedFee", fee: 999 }),
      lineup: [buildSupportAct({ fee: 120 })],
      planned: null,
    });

    expect(expectedFor(gig, settings)).toMatchObject({ income: 999, support: 120, rent: null });
  });
});

describe("defaultDirection", () => {
  test.for([
    ["fee", "income"],
    ["merch", "income"],
    ["buyout", "income"],
    ["travel", "expense"],
    ["support", "expense"],
    ["rent", "expense"],
    ["catering", "expense"],
    ["other", "expense"],
  ] as const)("books %s as %s", ([category, direction]) => {
    expect(defaultDirection(category)).toBe(direction);
  });
});

describe("receiptDraft", () => {
  test("starts a travel expense paid by the given person on the given day", () => {
    const payer = buildPerson();

    const draft = receiptDraft("2026-11-14", payer);

    expect(draft).toStrictEqual({
      id: null,
      direction: "expense",
      category: "travel",
      amount: null,
      date: "2026-11-14",
      note: "",
      heldBy: payer,
      payLater: false,
      receipt: null,
    });
  });
});

describe("payerChoices", () => {
  test("offers the people and keeps a payer who is no longer among them", () => {
    const [lena, jonas, gone] = [buildPerson(), buildPerson(), buildPerson()];

    const choices = payerChoices([lena, jonas], gone);

    expect(choices).toStrictEqual([lena, jonas, gone]);
  });

  test("lists a payer among the people once", () => {
    const [lena, jonas] = [buildPerson(), buildPerson()];

    expect(payerChoices([lena, jonas], jonas)).toStrictEqual([lena, jonas]);
  });
});

describe("gigPlace", () => {
  test.for([
    ["venue and city", { name: "Club Kabelsalat", city: "Leipzig" }, "Club Kabelsalat, Leipzig"],
    ["venue without a city", { name: "Club Kabelsalat", city: "" }, "Club Kabelsalat"],
    ["the title without a venue", null, "Support Fjørt"],
  ] as const)("names %s", ([, venue, place]) => {
    const gig = buildGigChoice({ title: "Support Fjørt", venue });

    expect(gigPlace(gig)).toBe(place);
  });
});

describe("receiptCategories", () => {
  test("lists the costs a member pays, without the support fee editors book", () => {
    expect(receiptCategories).toStrictEqual([
      "travel",
      "rent",
      "lodging",
      "catering",
      "crew",
      "gear",
      "other",
    ]);
  });
});

describe("bookedAmount", () => {
  test("signs an entry by its direction", () => {
    expect(bookedAmount(income(235.5))).toBe(235.5);
    expect(bookedAmount(expense(12.01))).toBe(-12.01);
  });
});
