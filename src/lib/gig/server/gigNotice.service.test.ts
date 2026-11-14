import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";

import { getGig } from "./gig.service";
import { claimRequestPost, releaseRequestPost } from "./gigNotice.service";

const at = new Date("2027-05-03T16:42:00Z");

describe("request post claim", () => {
  test("claims an unposted request once", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "pending" });

    const first = await claimRequestPost(db, id, at);
    const second = await claimRequestPost(db, id, at);

    expect([first, second]).toStrictEqual([true, false]);
    expect((await getGig(db, id))?.requestAnnouncedAt).toStrictEqual(at);
  });

  test.for(["confirmed", "declined", "cancelled"] as const)(
    "does not claim a %s gig",
    async (status, { db, insertGig }) => {
      const { id } = await insertGig({ status });

      expect(await claimRequestPost(db, id, at)).toBe(false);
    },
  );

  test("releases a claim so the request counts as unposted again", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "pending" });
    await claimRequestPost(db, id, at);

    await releaseRequestPost(db, id);

    expect((await getGig(db, id))?.requestAnnouncedAt).toBeNull();
    expect(await claimRequestPost(db, id, at)).toBe(true);
  });
});
