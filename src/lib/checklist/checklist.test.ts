import { describe, expect, test } from "vitest";

import { dueToOffset, offsetToDue, orderItems, phaseOf } from "./checklist";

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
