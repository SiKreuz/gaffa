import { describe, expect, test } from "vitest";

import { fakeId } from "#lib/testing/ids.js";

import { zipGroupOf } from "./receiptZip.schema";

describe("zipGroupOf", () => {
  test("reads a tour, a gig or a month", () => {
    const [tourId, gigId] = [fakeId("tour"), fakeId("gig")];

    const groups = [`tourId=${tourId}`, `gigId=${gigId}`, "month=2026-11"].map((query) =>
      zipGroupOf(new URLSearchParams(query)),
    );

    expect(groups).toStrictEqual([
      { kind: "tour", tourId },
      { kind: "gig", gigId },
      { kind: "month", month: "2026-11" },
    ]);
  });

  test.for([
    "",
    "month=2026-13",
    "month=2026-00",
    "month=2026-1",
    "month=26-11",
    "gigId=nope",
    "tourId=",
    "month=2026-11&month=2026-12",
    "month=2026-11&other=1",
  ])("refuses %j", (query) => {
    expect(zipGroupOf(new URLSearchParams(query))).toBeUndefined();
  });

  test("refuses two kinds at once", () => {
    const query = new URLSearchParams({ gigId: fakeId("gig"), tourId: fakeId("tour") });

    expect(zipGroupOf(query)).toBeUndefined();
  });
});
