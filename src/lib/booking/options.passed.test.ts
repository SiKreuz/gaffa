import { describe, expect, test } from "vitest";

import { buildBookingOption } from "#lib/testing/bookingFixtures.js";

import { filterCounts, passedRequests } from "./options";

const today = "2027-02-10";

describe("requests whose date passed", () => {
  test("lists them oldest first, without upcoming, offered or closed gigs", () => {
    const recent = buildBookingOption({ date: "2027-02-09" });
    const older = buildBookingOption({ date: "2027-01-20" });
    const upcoming = buildBookingOption({ date: today });
    const offer = buildBookingOption({ date: "2027-02-01", status: "pending" });
    const closed = buildBookingOption({ date: "2027-02-01", status: "declined" });

    const passed = passedRequests([recent, older, upcoming, offer, closed], today, "all");

    expect(passed).toStrictEqual([older, recent]);
  });

  test("counts an open-date request as passed only after its last possible day", () => {
    const open = buildBookingOption({ date: "2027-02-08", openUntil: today });
    const over = buildBookingOption({ date: "2027-02-07", openUntil: "2027-02-09" });

    const passed = passedRequests([open, over], today, "all");

    expect(passed).toStrictEqual([over]);
  });

  test.for(["all", "requested"] as const)("shows them under the filter %s", (filter) => {
    const option = buildBookingOption({ date: "2027-02-09", followUpOn: "2027-02-01" });

    const passed = passedRequests([option], today, filter);

    expect(passed).toStrictEqual([option]);
  });

  test.for(["pending", "due"] as const)("hides them under the filter %s", (filter) => {
    const option = buildBookingOption({ date: "2027-02-09", followUpOn: "2027-02-01" });

    const passed = passedRequests([option], today, filter);

    expect(passed).toStrictEqual([]);
  });

  test("counts them under all and requested", () => {
    const passed = buildBookingOption({ date: "2027-02-09", followUpOn: "2027-02-01" });

    const counts = filterCounts([passed], today);

    expect(counts).toStrictEqual({ all: 1, requested: 1, pending: 0, due: 0 });
  });
});
