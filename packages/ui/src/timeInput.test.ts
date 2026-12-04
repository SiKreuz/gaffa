import { describe, expect, test } from "vitest";

import { isCompleteTime, parseTime } from "./timeInput";

describe("parseTime", () => {
  test.for([
    ["19:30", "19:30"],
    ["19.30", "19:30"],
    ["19,30", "19:30"],
    ["19 30", "19:30"],
    ["1930", "19:30"],
    ["930", "09:30"],
    ["7", "07:00"],
    ["07", "07:00"],
    ["7:5", "07:05"],
    ["0:00", "00:00"],
    [" 23:59 ", "23:59"],
    ["", ""],
  ] as const)("reads %o as %s", ([text, expected]) => {
    const time = parseTime(text);

    expect(time).toBe(expected);
  });

  test.for(["24:00", "19:60", "12345", "7pm", "19:30:00", ":30", "abc"])("refuses %o", (text) => {
    const time = parseTime(text);

    expect(time).toBeNull();
  });
});

describe("isCompleteTime", () => {
  test.for([
    ["19:30", true],
    ["1930", true],
    ["7:05", true],
    ["7:5", false],
    ["19", false],
    ["193", false],
    ["25:00", false],
  ] as const)("says %o is complete: %s", ([text, expected]) => {
    const complete = isCompleteTime(text);

    expect(complete).toBe(expected);
  });
});
