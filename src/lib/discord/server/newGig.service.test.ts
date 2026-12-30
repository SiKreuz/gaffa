import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { test } from "#lib/server/testing.js";

import { discordWith } from "./fakeDiscord";
import { announceNewGig } from "./newGig.service";

const everything = { discordRequestPing: true, discordNoticeConfirmed: true };

describe("announceNewGig", () => {
  test("posts the confirmed notice and no request for a confirmed gig", async ({
    db,
    insertGig,
  }) => {
    const gig = await insertGig({ status: "confirmed", date: "2027-06-12" });
    const { context, posted } = await discordWith(db, everything);
    const actorName = faker.person.firstName();

    await announceNewGig(db, { gigId: gig.id, status: "confirmed", actorName }, context);
    const stored = await getGig(db, gig.id);

    expect(posted).toHaveLength(1);
    expect(posted[0]?.embeds[0]?.footer.text).toContain(actorName);
    expect(stored?.requestAnnouncedAt).toBeNull();
  });

  test("asks the band for a request", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending", date: "2027-06-12" });
    const { context, posted } = await discordWith(db, everything);

    await announceNewGig(
      db,
      { gigId: gig.id, status: "pending", actorName: faker.person.firstName() },
      context,
    );
    const stored = await getGig(db, gig.id);

    expect(posted).toHaveLength(1);
    expect(stored?.requestAnnouncedAt).not.toBeNull();
  });

  test("posts nothing for a gig created as a request", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "requested" });
    const { context, posted } = await discordWith(db, everything);

    await announceNewGig(
      db,
      { gigId: gig.id, status: "requested", actorName: faker.person.firstName() },
      context,
    );
    const stored = await getGig(db, gig.id);

    expect(posted).toHaveLength(0);
    expect(stored?.requestAnnouncedAt).toBeNull();
  });
});
