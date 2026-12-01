import { describe, expect } from "vitest";

import { buildGigBasicsInput, test } from "#lib/server/testing.js";

import { getGig, updateBasics } from "./gig.service";

const requestedAt = "2027-02-01";

describe("a request's follow-up when the gig moves", () => {
  test.for([
    { date: "2027-02-12", followUpOn: "2027-02-12" },
    { date: "2027-09-01", followUpOn: "2027-02-15" },
  ])(
    "keeps the follow-up on $followUpOn for a gig moved to $date",
    async (moved, { db, insertGig }) => {
      const { id } = await insertGig({
        status: "requested",
        date: "2027-05-01",
        requestedAt,
        followUpOn: "2027-02-15",
      });

      await updateBasics(db, id, buildGigBasicsInput({ date: moved.date }));
      const gig = await getGig(db, id);

      expect(gig?.request?.followUpOn).toBe(moved.followUpOn);
    },
  );

  test("moves a follow-up from before the request to the day it was asked", async ({
    db,
    insertGig,
  }) => {
    const { id } = await insertGig({
      status: "requested",
      date: "2027-06-11",
      requestedAt,
      followUpOn: "2026-06-11",
    });

    await updateBasics(db, id, buildGigBasicsInput({ date: "2027-06-11" }));
    const gig = await getGig(db, id);

    expect(gig?.request?.followUpOn).toBe(requestedAt);
  });
});
