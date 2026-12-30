import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { toDate } from "#lib/server/clock.js";
import { test } from "#lib/server/testing.js";

import { discordWith, now } from "./fakeDiscord";
import { announceRequest } from "./request.service";
import { announceVenueYes, announceWithdrawals } from "./venueYesNotice.service";

const allNotices = {
  discordNoticeConfirmed: true,
  discordNoticeDeclined: true,
  discordNoticeCancelled: true,
};

describe("announceVenueYes", () => {
  test("posts the request when the venue's yes becomes an offer", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending", date: "2027-06-12" });
    const { context, posted } = await discordWith(db, allNotices);
    const actorName = faker.person.firstName();

    await announceVenueYes(db, { gigId: gig.id, next: "offer", actorName }, context);

    expect(posted).toHaveLength(1);
    expect(posted[0]?.embeds[0]?.url).toBe(`https://gigs.example.org/gigs/${gig.id}#rsvp`);
    expect((await getGig(db, gig.id))?.requestAnnouncedAt).toStrictEqual(toDate(now));
  });

  test("posts the confirmed notice when the venue's yes confirms the gig", async ({
    db,
    insertGig,
  }) => {
    const gig = await insertGig({ status: "confirmed", date: "2027-06-12" });
    const { context, posted } = await discordWith(db, allNotices);
    const actorName = faker.person.firstName();

    await announceVenueYes(db, { gigId: gig.id, next: "confirm", actorName }, context);

    expect(posted).toHaveLength(1);
    expect(posted[0]?.embeds[0]?.url).toBe(`https://gigs.example.org/gigs/${gig.id}`);
    expect(posted[0]?.embeds[0]?.footer.text).toContain(actorName);
  });
});

describe("announceWithdrawals", () => {
  test("posts a declined notice only for the withdrawn offers", async ({ db, insertGig }) => {
    const asked = await insertGig({ status: "declined" });
    const offered = await insertGig({ status: "declined" });
    const { context, posted } = await discordWith(db, allNotices);
    const withdrawn = [
      { id: asked.id, from: "requested" as const },
      { id: offered.id, from: "pending" as const },
    ];

    await announceWithdrawals(db, { withdrawn, actorName: faker.person.firstName() }, context);

    expect(posted).toHaveLength(1);
    expect(posted[0]?.content).toContain(offered.title);
  });

  test("updates the request post of a withdrawn offer", async ({ db, insertGig }) => {
    const offered = await insertGig({ status: "pending", date: "2027-06-12" });
    const discord = await discordWith(db, { ...allNotices, discordNoticeDeclined: false });
    await announceRequest(db, offered.id, discord.context);
    const { context, edited } = await discordWith(db, {
      ...allNotices,
      discordNoticeDeclined: false,
    });

    await announceWithdrawals(
      db,
      { withdrawn: [{ id: offered.id, from: "pending" }], actorName: faker.person.firstName() },
      context,
    );

    expect(edited).toHaveLength(1);
  });
});
