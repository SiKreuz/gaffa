import { describe, expect, test } from "vitest";

import { fakeId } from "#lib/testing/ids.js";

import { issueTicket, redeemTicket, uploadLifetimeMs } from "./uploadTickets";

const ticket = () => ({
  userId: fakeId("user"),
  fileName: "rider.pdf",
  target: { kind: "gigFile" as const, gigId: fakeId("gig"), fileKind: "rider" as const },
});

describe("upload tickets", () => {
  test("redeems a ticket once", () => {
    const issued = ticket();
    const token = issueTicket(issued, 0);

    const first = redeemTicket(token, 1000);
    const second = redeemTicket(token, 1000);

    expect(first).toMatchObject(issued);
    expect(second).toBeUndefined();
  });

  test("refuses a ticket after its lifetime", () => {
    const token = issueTicket(ticket(), 0);

    expect(redeemTicket(token, uploadLifetimeMs + 1)).toBeUndefined();
  });

  test("refuses an unknown token", () => {
    expect(redeemTicket("unknown", 0)).toBeUndefined();
  });
});
