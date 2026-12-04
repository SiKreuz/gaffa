import { describe, expect, test } from "vitest";

import { fakeId } from "#lib/testing/ids.js";

import { issueTicket, redeemTicket, uploadLifetime } from "./uploadTickets";

const ticket = () => ({
  userId: fakeId("user"),
  fileName: "rider.pdf",
  target: { kind: "gigFile" as const, gigId: fakeId("gig"), fileKind: "rider" as const },
});

const issuedAt = Temporal.Instant.from("2026-12-04T18:00:00Z");

describe("upload tickets", () => {
  test("redeems a ticket once", () => {
    const issued = ticket();
    const token = issueTicket(issued, issuedAt);

    const first = redeemTicket(token, issuedAt.add({ seconds: 1 }));
    const second = redeemTicket(token, issuedAt.add({ seconds: 1 }));

    expect(first).toMatchObject(issued);
    expect(second).toBeUndefined();
  });

  test("refuses a ticket after its lifetime", () => {
    const token = issueTicket(ticket(), issuedAt);

    expect(
      redeemTicket(token, issuedAt.add(uploadLifetime).add({ milliseconds: 1 })),
    ).toBeUndefined();
  });

  test("refuses an unknown token", () => {
    expect(redeemTicket("unknown", issuedAt)).toBeUndefined();
  });
});
