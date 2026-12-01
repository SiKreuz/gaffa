import { describe, expect, test } from "vitest";

import { activeSection } from "./onThisPage";

describe("activeSection", () => {
  const tops = [
    { id: "timetable" as const, top: -400 },
    { id: "setlist" as const, top: 120 },
    { id: "deal" as const, top: 500 },
    { id: "travel" as const, top: 800 },
  ];

  test.for<{ line: number; atBottom: boolean; expected: string | null }>([
    { line: 300, atBottom: false, expected: "setlist" },
    { line: 100, atBottom: false, expected: "timetable" },
    { line: 300, atBottom: true, expected: "travel" },
    { line: -500, atBottom: false, expected: null },
  ])(
    "picks $expected with the line at $line and bottom reached $atBottom",
    ({ line, atBottom, expected }) => {
      const active = activeSection(tops, line, atBottom);

      expect(active).toBe(expected);
    },
  );
});
