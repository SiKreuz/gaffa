import { describe, expect, test } from "vitest";

import {
  dueDate,
  dueLabel,
  dueToOffset,
  groupByPhase,
  hasAmount,
  offsetToDue,
  orderItems,
  phaseOf,
  postedDue,
  urgency,
} from "./checklist";

const today = "2026-10-28";

describe("dueDate", () => {
  test.for([
    { offset: null, expected: null },
    { offset: -28, expected: "2026-10-31" },
    { offset: 0, expected: "2026-11-28" },
    { offset: 7, expected: "2026-12-05" },
    { offset: 700_000_000, expected: null },
    { offset: -700_000_000, expected: null },
    { offset: 7_000_000, expected: null },
    { offset: -7_000_000, expected: null },
  ] as const)("moves the gig date by $offset days", ({ offset, expected }) => {
    const due = dueDate("2026-11-28", offset);

    expect(due).toBe(expected);
  });
});

describe("urgency", () => {
  test.for([
    { due: null, expected: null },
    { due: "2026-10-27", expected: "overdue" },
    { due: "2026-10-28", expected: "soon" },
    { due: "2026-11-04", expected: "soon" },
    { due: "2026-11-05", expected: "later" },
  ] as const)("rates a due date of $due as $expected", ({ due, expected }) => {
    const level = urgency(due, today);

    expect(level).toBe(expected);
  });
});

describe("dueLabel", () => {
  test.for([
    { due: "2026-10-27", de: "seit gestern", en: "yesterday" },
    { due: "2026-10-24", de: "seit 4 Tagen", en: "4 days ago" },
    { due: "2026-10-28", de: "heute", en: "today" },
    { due: "2026-10-29", de: "morgen", en: "tomorrow" },
    { due: "2026-11-11", de: "in 14 Tagen", en: "in 14 days" },
    { due: "2026-11-12", de: "bis 12.11.", en: "by 11/12" },
  ] as const)("labels $due as $de and $en", ({ due, de, en }) => {
    expect(dueLabel(due, today, "de")).toBe(de);
    expect(dueLabel(due, today, "en")).toBe(en);
  });
});

describe("offsetToDue", () => {
  test.for([
    { offset: null, expected: { amount: null, unit: "none" } },
    { offset: 0, expected: { amount: null, unit: "gigDay" } },
    { offset: -28, expected: { amount: 4, unit: "weeksBefore" } },
    { offset: -3, expected: { amount: 3, unit: "daysBefore" } },
    { offset: 7, expected: { amount: 1, unit: "weeksAfter" } },
    { offset: 1, expected: { amount: 1, unit: "daysAfter" } },
  ] as const)("turns $offset into an amount and a unit", ({ offset, expected }) => {
    const due = offsetToDue(offset);

    expect(due).toStrictEqual(expected);
  });
});

describe("dueToOffset", () => {
  test.for([
    { amount: null, unit: "none", expected: null },
    { amount: null, unit: "gigDay", expected: 0 },
    { amount: 4, unit: "weeksBefore", expected: -28 },
    { amount: 3, unit: "daysBefore", expected: -3 },
    { amount: 2, unit: "weeksAfter", expected: 14 },
    { amount: 1, unit: "daysAfter", expected: 1 },
  ] as const)("turns $amount $unit into $expected", ({ amount, unit, expected }) => {
    const offset = dueToOffset(amount, unit);

    expect(offset).toBe(expected);
  });
});

describe("hasAmount", () => {
  test.for([
    { unit: "weeksBefore", expected: true },
    { unit: "daysAfter", expected: true },
    { unit: "gigDay", expected: false },
    { unit: "none", expected: false },
  ] as const)("asks for an amount with $unit: $expected", ({ unit, expected }) => {
    expect(hasAmount(unit)).toBe(expected);
  });
});

describe("phaseOf", () => {
  test.for([
    { offset: null, expected: "preparation" },
    { offset: -8, expected: "preparation" },
    { offset: -7, expected: "gigWeek" },
    { offset: 0, expected: "gigWeek" },
    { offset: 1, expected: "after" },
  ] as const)("puts $offset into $expected", ({ offset, expected }) => {
    const phase = phaseOf(offset);

    expect(phase).toBe(expected);
  });
});

describe("orderItems", () => {
  test("orders by offset, then position, with items without an offset last", () => {
    const items = [
      { label: "a", dueOffsetDays: null, position: 0 },
      { label: "b", dueOffsetDays: 3, position: 1 },
      { label: "c", dueOffsetDays: -7, position: 3 },
      { label: "d", dueOffsetDays: -7, position: 2 },
    ];

    const ordered = orderItems(items).map(({ label }) => label);

    expect(ordered).toStrictEqual(["d", "c", "b", "a"]);
  });
});

describe("groupByPhase", () => {
  test("groups items by phase in phase order and leaves out empty phases", () => {
    const after = { label: "after", dueOffsetDays: 3 };
    const undated = { label: "undated", dueOffsetDays: null };
    const early = { label: "early", dueOffsetDays: -28 };

    const groups = groupByPhase([after, undated, early], (item) => item.dueOffsetDays);

    expect(groups).toStrictEqual([
      { phase: "preparation", items: [undated, early] },
      { phase: "after", items: [after] },
    ]);
  });
});

describe("postedDue", () => {
  test.for([
    { row: { amount: 3, unit: "daysBefore" }, expected: { amount: 3, unit: "daysBefore" } },
    { row: { amount: 3, unit: "none" }, expected: { amount: null, unit: "none" } },
    { row: { amount: 1, unit: "gigDay" }, expected: { amount: null, unit: "gigDay" } },
  ] as const)("posts $row as $expected", ({ row, expected }) => {
    expect(postedDue(row)).toStrictEqual(expected);
  });
});
