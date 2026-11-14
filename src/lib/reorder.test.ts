import { describe, expect, test } from "vitest";

import {
  edgeScroll,
  insertAt,
  landsInPlace,
  moveTo,
  moveToIndex,
  slotAt,
  stepTarget,
  within,
} from "./reorder";

const items = ["a", "b", "c", "d"];

describe("reorder", () => {
  test.for([
    { from: 0, slot: 2, expected: ["b", "a", "c", "d"] },
    { from: 0, slot: 4, expected: ["b", "c", "d", "a"] },
    { from: 3, slot: 0, expected: ["d", "a", "b", "c"] },
    { from: 2, slot: 1, expected: ["a", "c", "b", "d"] },
    { from: 1, slot: 1, expected: ["a", "b", "c", "d"] },
    { from: 1, slot: 2, expected: ["a", "b", "c", "d"] },
  ])("moves the item at $from into slot $slot", ({ from, slot, expected }) => {
    const moved = moveTo(items, from, slot);

    expect(moved).toStrictEqual(expected);
  });

  test("leaves the original list untouched", () => {
    const original = [...items];

    moveTo(original, 0, 3);

    expect(original).toStrictEqual(items);
  });

  test.for([
    { slot: 0, expected: ["x", "a", "b", "c", "d"] },
    { slot: 2, expected: ["a", "b", "x", "c", "d"] },
    { slot: 4, expected: ["a", "b", "c", "d", "x"] },
  ])("inserts a new item into slot $slot", ({ slot, expected }) => {
    const inserted = insertAt(items, slot, "x");

    expect(inserted).toStrictEqual(expected);
  });

  test.for([
    { y: 5, expected: 0 },
    { y: 15, expected: 1 },
    { y: 30, expected: 2 },
    { y: 100, expected: 3 },
  ])("finds slot $expected for a pointer at $y", ({ y, expected }) => {
    const slot = slotAt([10, 20, 40], y);

    expect(slot).toBe(expected);
  });

  test.for([
    { from: 2, slot: 2, expected: true },
    { from: 2, slot: 3, expected: true },
    { from: 2, slot: 1, expected: false },
    { from: 2, slot: 4, expected: false },
  ])("tells whether slot $slot keeps item $from in place", ({ from, slot, expected }) => {
    const inPlace = landsInPlace(from, slot);

    expect(inPlace).toBe(expected);
  });

  test.for([
    { from: 0, to: 1, expected: ["b", "a", "c", "d"] },
    { from: 2, to: 0, expected: ["c", "a", "b", "d"] },
    { from: 1, to: 3, expected: ["a", "c", "d", "b"] },
    { from: 1, to: 1, expected: ["a", "b", "c", "d"] },
  ])("moves the item at $from to index $to", ({ from, to, expected }) => {
    const moved = moveToIndex(items, from, to);

    expect(moved).toStrictEqual(expected);
  });

  const box = { left: 100, right: 300, top: 50, bottom: 150 };

  test.for([
    { name: "inside", x: 200, y: 100, margin: 0, expected: true },
    { name: "on the edge", x: 100, y: 150, margin: 0, expected: true },
    { name: "left of it", x: 90, y: 100, margin: 0, expected: false },
    { name: "left of it within the margin", x: 90, y: 100, margin: 16, expected: true },
    { name: "below it", x: 200, y: 180, margin: 16, expected: false },
  ])("tells whether a point $name lies within a box", ({ x, y, margin, expected }) => {
    const hit = within(box, { x, y }, margin);

    expect(hit).toBe(expected);
  });

  test.for([
    { y: 400, expected: 0 },
    { y: 0, expected: -14 },
    { y: 28, expected: -7 },
    { y: 800, expected: 14 },
    { y: 772, expected: 7 },
  ])("scrolls by $expected for a pointer at $y near the edges", ({ y, expected }) => {
    const step = edgeScroll(y, 800);

    expect(step).toBe(expected);
  });

  test.for([
    { key: "ArrowUp", index: 2, expected: 1 },
    { key: "ArrowUp", index: 0, expected: null },
    { key: "ArrowDown", index: 2, expected: 3 },
    { key: "ArrowDown", index: 3, expected: null },
    { key: "Escape", index: 3, expected: 1 },
    { key: "Tab", index: 2, expected: null },
  ])("steps $key from index $index to $expected", ({ key, index, expected }) => {
    const target = stepTarget(key, { index, origin: 1, length: 4 });

    expect(target).toBe(expected);
  });
});
