import { describe, expect } from "vitest";

import { putOnTour } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";

import { getSettlement, settle } from "./settle.service";

describe("who played when settling", () => {
  test("refuses a tour that lists the same gig twice", async ({ db, insertGig, insertUser }) => {
    const gig = await insertGig({ status: "confirmed" });
    const tourId = await putOnTour(db, [gig, await insertGig({ status: "confirmed" })]);
    const member = await insertUser();
    const entry = { gigId: gig.id, userIds: [member.id] };

    const outcome = await settle(db, { tourId }, { by: member.id, played: [entry, entry] });

    expect(outcome).toBe("invalid");
    expect(await getSettlement(db, { tourId })).toBeNull();
  });
});
