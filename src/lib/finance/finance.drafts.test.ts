import { describe, expect, test } from "vitest";

import { estimateDrafts } from "./finance";

describe("estimateDrafts", () => {
  const date = "2026-11-14";

  test("offers the planned fee as income and the planned travel as expense", () => {
    const drafts = estimateDrafts(
      { income: 800, travel: 142, support: null, rent: null },
      date,
      [],
    );

    expect(drafts).toStrictEqual([
      { direction: "income", category: "fee", amount: 800, date, note: "" },
      { direction: "expense", category: "travel", amount: 142, date, note: "" },
    ]);
  });

  test("offers a rented venue's door take as fee and its rent last, like the table", () => {
    const drafts = estimateDrafts(
      { income: -120.5, travel: 88, support: null, rent: 300 },
      date,
      [],
    );

    expect(drafts).toStrictEqual([
      { direction: "income", category: "fee", amount: 179.5, date, note: "" },
      { direction: "expense", category: "travel", amount: 88, date, note: "" },
      { direction: "expense", category: "rent", amount: 300, date, note: "" },
    ]);
  });

  test("offers a planned loss without a known rent as a fee expense", () => {
    const drafts = estimateDrafts(
      { income: -120.5, travel: null, support: null, rent: null },
      date,
      [],
    );

    expect(drafts).toStrictEqual([
      { direction: "expense", category: "fee", amount: 120.5, date, note: "" },
    ]);
  });

  test("offers each support act's fee with the act's name", () => {
    const lineup = [
      { name: "Glasgarten", fee: 150 },
      { name: "Nachtfalter", fee: null },
      { name: "Mondfabrik", fee: 80.5 },
    ];

    const drafts = estimateDrafts(
      { income: null, travel: null, support: 230.5, rent: null },
      date,
      lineup,
    );

    expect(drafts).toStrictEqual([
      { direction: "expense", category: "support", amount: 150, date, note: "Glasgarten" },
      { direction: "expense", category: "support", amount: 80.5, date, note: "Mondfabrik" },
    ]);
  });

  test("offers the planned support sum when no act in the line-up has a fee", () => {
    const drafts = estimateDrafts(
      { income: null, travel: null, support: 120, rent: null },
      date,
      [],
    );

    expect(drafts).toStrictEqual([
      { direction: "expense", category: "support", amount: 120, date, note: "" },
    ]);
  });

  test("offers nothing the plan doesn't know", () => {
    const drafts = estimateDrafts({ income: null, travel: 0, support: null, rent: 0 }, date, []);

    expect(drafts).toStrictEqual([]);
  });
});
