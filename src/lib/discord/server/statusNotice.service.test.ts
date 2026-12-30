import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, vi } from "vitest";

import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import type { NoticeStatus } from "../notices";
import { discordWith } from "./fakeDiscord";
import { announceStatus } from "./statusNotice.service";

const allNotices = {
  discordNoticeConfirmed: true,
  discordNoticeDeclined: true,
  discordNoticeCancelled: true,
};

const noticeSetting = {
  confirmed: "discordNoticeConfirmed",
  declined: "discordNoticeDeclined",
  cancelled: "discordNoticeCancelled",
} as const;

const upcoming = "2027-06-12";

const previous = { confirmed: "pending", declined: "pending", cancelled: "confirmed" } as const;

describe("announceStatus", () => {
  test.for<NoticeStatus>(["confirmed", "declined", "cancelled"])(
    "posts a notice for a %s gig",
    async (status, { db, insertGig }) => {
      const gig = await insertGig({ status, date: upcoming });
      const { context, posted, fetch, url } = await discordWith(db, allNotices);
      const actorName = faker.person.firstName();

      await announceStatus(
        db,
        { gigId: gig.id, from: previous[status], status, actorName },
        context,
      );

      expect(fetch).toHaveBeenCalledWith(`${url}?wait=true`, expect.anything());
      expect(posted[0]?.content).toContain(gig.title);
      expect(posted[0]?.embeds[0]?.url).toBe(`https://gigs.example.org/gigs/${gig.id}`);
      expect(posted[0]?.embeds[0]?.footer.text).toContain(actorName);
    },
  );

  test.for<NoticeStatus>(["confirmed", "declined", "cancelled"])(
    "posts nothing when %s notices are off",
    async (status, { db, insertGig }) => {
      const gig = await insertGig({ status, date: upcoming });
      const { context, fetch } = await discordWith(db, {
        ...allNotices,
        [noticeSetting[status]]: false,
      });

      await announceStatus(
        db,
        { gigId: gig.id, from: previous[status], status, actorName: faker.person.firstName() },
        context,
      );

      expect(fetch).not.toHaveBeenCalled();
    },
  );

  test("posts a confirmed notice for a cancelled gig that was reopened", async ({
    db,
    insertGig,
  }) => {
    const gig = await insertGig({ status: "confirmed", date: upcoming });
    const { context, posted } = await discordWith(db, allNotices);

    await announceStatus(
      db,
      {
        gigId: gig.id,
        from: "cancelled",
        status: "confirmed",
        actorName: faker.person.firstName(),
      },
      context,
    );

    expect(posted).toHaveLength(1);
    expect(posted[0]?.content).toContain("wir spielen");
  });

  test.for([
    ["2027-05-02", 0],
    ["2027-05-03", 1],
  ] as const)(
    "posts a gig confirmed on %s as %i notices",
    async ([date, count], { db, insertGig }) => {
      const gig = await insertGig({ status: "confirmed", date });
      const { context, posted } = await discordWith(db, allNotices);

      await announceStatus(
        db,
        {
          gigId: gig.id,
          from: "pending",
          status: "confirmed",
          actorName: faker.person.firstName(),
        },
        context,
      );

      expect(posted).toHaveLength(count);
    },
  );

  test("still posts a past gig that was cancelled", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "cancelled", date: "2027-05-02" });
    const { context, posted } = await discordWith(db, allNotices);

    await announceStatus(
      db,
      {
        gigId: gig.id,
        from: "confirmed",
        status: "cancelled",
        actorName: faker.person.firstName(),
      },
      context,
    );

    expect(posted).toHaveLength(1);
  });

  test("posts nothing without a webhook", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "confirmed", date: upcoming });
    const { context, fetch } = await discordWith(db, { ...allNotices, discordWebhookUrl: "" });

    await announceStatus(
      db,
      { gigId: gig.id, from: "pending", status: "confirmed", actorName: faker.person.firstName() },
      context,
    );

    expect(fetch).not.toHaveBeenCalled();
  });

  test("posts nothing when the gig has moved on to another status", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    const { context, fetch } = await discordWith(db, allNotices);

    await announceStatus(
      db,
      { gigId: gig.id, from: "pending", status: "confirmed", actorName: faker.person.firstName() },
      context,
    );

    expect(fetch).not.toHaveBeenCalled();
  });

  test("posts nothing for a declined request the band was never offered", async ({
    db,
    insertGig,
  }) => {
    const gig = await insertGig({ status: "declined" });
    const { context, fetch } = await discordWith(db, allNotices);

    await announceStatus(
      db,
      { gigId: gig.id, from: "requested", status: "declined", actorName: faker.person.firstName() },
      context,
    );

    expect(fetch).not.toHaveBeenCalled();
  });

  test("posts nothing for an unknown gig", async ({ db }) => {
    const { context, fetch } = await discordWith(db, allNotices);

    await announceStatus(
      db,
      {
        gigId: fakeId("gig"),
        from: "pending",
        status: "declined",
        actorName: faker.person.firstName(),
      },
      context,
    );

    expect(fetch).not.toHaveBeenCalled();
  });

  test("logs a failed post instead of throwing", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "cancelled" });
    const { context } = await discordWith(db, allNotices, 500);
    const logged = vi.spyOn(console, "error").mockReturnValue();

    const run = announceStatus(
      db,
      {
        gigId: gig.id,
        from: "confirmed",
        status: "cancelled",
        actorName: faker.person.firstName(),
      },
      context,
    );

    await expect(run).resolves.toBeUndefined();
    expect(logged).toHaveBeenCalledWith("Discord status notice failed", gig.id);
  });
});
