import { describe, expect, test } from "vitest";

import { yearParamSchema } from "./year.schema";

describe("yearParamSchema", () => {
  test.for([
    ["2026", 2026],
    ["1999", 1999],
  ] as const)("reads %s as %i", ([param, year]) => {
    expect(yearParamSchema.parse(param)).toBe(year);
  });

  test.for(["", "26", "20260", "2026a", " 2026", "-202", null])("refuses %j", (param) => {
    expect(yearParamSchema.safeParse(param).success).toBe(false);
  });
});
