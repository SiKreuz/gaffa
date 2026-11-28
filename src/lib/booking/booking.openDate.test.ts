import { describe, expect, test } from "vitest";

import { canFollowUp, venueMaySayYes } from "./booking";

describe("open-date requests", () => {
  const open = { status: "requested", date: "2027-05-08", openUntil: "2027-05-10" } as const;

  test.for([
    { today: "2027-05-10", allowed: true },
    { today: "2027-05-11", allowed: false },
  ])("follow up and take a yes on $today: $allowed", ({ today, allowed }) => {
    const rules = [canFollowUp(open, today), venueMaySayYes(open, today)];

    expect(rules).toStrictEqual([allowed, allowed]);
  });
});
