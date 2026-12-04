import { describe, expect, test } from "vitest";

import { newDateRow } from "./booking";

describe("newDateRow", () => {
  test("starts without a date and without a venue", () => {
    const row = newDateRow();

    expect(row).toStrictEqual({ date: "", venueId: null });
  });
});
