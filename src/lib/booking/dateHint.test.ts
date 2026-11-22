import { describe, expect, test } from "vitest";

import { buildBookingOption } from "#lib/testing/bookingFixtures.js";

import { dateHint } from "./dateHint";

const date = "2027-03-14";

describe("dateHint", () => {
  test("counts the open options on the date", () => {
    const options = [
      buildBookingOption({ date, status: "requested" }),
      buildBookingOption({ date, status: "pending" }),
      buildBookingOption({ date: "2027-03-15", status: "requested" }),
      buildBookingOption({ date, status: "declined", outcome: "noAnswer" }),
    ];

    const hint = dateHint(options, date);

    expect(hint).toStrictEqual({ options: 2, confirmed: null });
  });

  test("names the gig already confirmed on the date", () => {
    const confirmed = buildBookingOption({ date, status: "confirmed" });

    const hint = dateHint([confirmed], date);

    expect(hint).toStrictEqual({ options: 0, confirmed: confirmed.title });
  });

  test.for(["", "2027-03-20"])("has nothing to say about the date %o", (empty) => {
    const options = [buildBookingOption({ date })];

    const hint = dateHint(options, empty);

    expect(hint).toBeNull();
  });
});
