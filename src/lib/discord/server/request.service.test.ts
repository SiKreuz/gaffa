import { faker } from "@faker-js/faker";
import { describe, expect, vi } from "vitest";
import { z } from "zod";

import { getGig } from "#lib/gig/server/gig.service.js";
import type { Db } from "#lib/server/db.js";
import { buildDiscordSettingsInput, test } from "#lib/server/testing.js";
import { updateDiscordSettings } from "#lib/settings/server/settings.service.js";

import type { ReminderContext } from "./reminder.service";
import { announceRequest, sendRequestNow } from "./request.service";
import type { WebhookFetch } from "./webhook";

const now = new Date("2027-05-03T16:42:00Z");

const postedSchema = z.object({
  content: z.string(),
  embeds: z.array(z.object({ url: z.string() })),
});

function fakeClient(status = 204) {
  const posted: z.output<typeof postedSchema>[] = [];
  const fetch = vi.fn<WebhookFetch>((_url, init) => {
    posted.push(postedSchema.parse(JSON.parse(z.string().parse(init.body))));
    return Promise.resolve(new Response(null, { status }));
  });
  const context: ReminderContext = {
    client: { fetch, wait: () => Promise.resolve() },
    now,
    gigUrl: (id) => `https://gigs.example.org/gigs/${id}`,
  };
  return { context, posted, fetch };
}

async function discordWith(
  db: Db,
  overrides: Parameters<typeof buildDiscordSettingsInput>[0] = {},
  status = 204,
) {
  const url = faker.internet.url();
  await updateDiscordSettings(
    db,
    buildDiscordSettingsInput({
      discordLocale: "de",
      discordRequestPing: true,
      discordPingEveryone: false,
      discordWebhookUrl: url,
      ...overrides,
    }),
  );
  return { ...fakeClient(status), url };
}

describe("announceRequest", () => {
  test("posts a new request and remembers when", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    const { context, posted, fetch, url } = await discordWith(db);

    await announceRequest(db, gig.id, context);

    expect(fetch).toHaveBeenCalledWith(url, expect.anything());
    expect(posted[0]?.content).toContain(gig.title);
    expect(posted[0]?.embeds[0]?.url).toBe(`https://gigs.example.org/gigs/${gig.id}#rsvp`);
    expect((await getGig(db, gig.id))?.requestAnnouncedAt).toStrictEqual(now);
  });

  test("posts a request only once", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    await announceRequest(db, gig.id, (await discordWith(db)).context);
    const again = fakeClient();

    await announceRequest(db, gig.id, again.context);

    expect(again.fetch).not.toHaveBeenCalled();
  });

  test.for(["confirmed", "declined", "cancelled"] as const)(
    "leaves a %s gig alone",
    async (status, { db, insertGig }) => {
      const gig = await insertGig({ status });
      const { context, fetch } = await discordWith(db);

      await announceRequest(db, gig.id, context);

      expect(fetch).not.toHaveBeenCalled();
    },
  );

  test("posts nothing when request pings are off", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    const { context, fetch } = await discordWith(db, { discordRequestPing: false });

    await announceRequest(db, gig.id, context);

    expect(fetch).not.toHaveBeenCalled();
    expect((await getGig(db, gig.id))?.requestAnnouncedAt).toBeNull();
  });

  test("posts nothing without a webhook", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    const { context, fetch } = await discordWith(db, { discordWebhookUrl: "" });

    await announceRequest(db, gig.id, context);

    expect(fetch).not.toHaveBeenCalled();
  });

  test("leaves the request unsent when Discord rejects it", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    const { context } = await discordWith(db, {}, 500);

    await announceRequest(db, gig.id, context);

    expect((await getGig(db, gig.id))?.requestAnnouncedAt).toBeNull();
  });

  test("pings everyone when the settings ask for it", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    const { context, posted } = await discordWith(db, { discordPingEveryone: true });

    await announceRequest(db, gig.id, context);

    expect(posted[0]?.content.startsWith("@everyone ")).toBe(true);
  });

  test("never throws and releases the claim when posting breaks", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    const { context } = await discordWith(db);
    const error = vi.spyOn(console, "error").mockReturnValue();
    const broken: ReminderContext = {
      ...context,
      gigUrl: () => {
        throw new Error("no origin");
      },
    };

    await expect(announceRequest(db, gig.id, broken)).resolves.toBeUndefined();
    expect(error).toHaveBeenCalledWith("Discord request failed", expect.any(Error));
    expect((await getGig(db, gig.id))?.requestAnnouncedAt).toBeNull();
  });

  test("ignores an unknown gig", async ({ db }) => {
    const { context, fetch } = await discordWith(db);

    await announceRequest(db, faker.string.uuid(), context);

    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("sendRequestNow", () => {
  test("posts an unposted request even when request pings are off", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    const { context, fetch, url } = await discordWith(db, { discordRequestPing: false });

    const result = await sendRequestNow(db, gig.id, context);

    expect(result).toStrictEqual({ ok: true });
    expect(fetch).toHaveBeenCalledWith(url, expect.anything());
    expect((await getGig(db, gig.id))?.requestAnnouncedAt).toStrictEqual(now);
  });

  test("does not post an already posted request again", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    await announceRequest(db, gig.id, (await discordWith(db)).context);
    const again = fakeClient();

    const result = await sendRequestNow(db, gig.id, again.context);

    expect(result).toStrictEqual({ ok: true });
    expect(again.fetch).not.toHaveBeenCalled();
  });

  test("posts once when sent twice at the same time", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    const { context, posted } = await discordWith(db);

    await Promise.all([
      sendRequestNow(db, gig.id, context),
      sendRequestNow(db, gig.id, context),
      announceRequest(db, gig.id, context),
    ]);

    expect(posted).toHaveLength(1);
  });

  test("reports when Discord rejects the post", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    const { context } = await discordWith(db, {}, 401);

    const result = await sendRequestNow(db, gig.id, context);

    expect(result).toStrictEqual({ ok: false, message: "discordFailed" });
    expect((await getGig(db, gig.id))?.requestAnnouncedAt).toBeNull();
  });

  test("reports a missing webhook", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    const { context, fetch } = await discordWith(db, { discordWebhookUrl: "" });

    const result = await sendRequestNow(db, gig.id, context);

    expect(result).toStrictEqual({ ok: false, message: "discordFailed" });
    expect(fetch).not.toHaveBeenCalled();
  });

  test.for(["confirmed", "declined", "cancelled"] as const)(
    "refuses to post a %s gig",
    async (status, { db, insertGig }) => {
      const gig = await insertGig({ status });
      const { context, fetch } = await discordWith(db);

      const result = await sendRequestNow(db, gig.id, context);

      expect(result).toStrictEqual({ ok: false, message: "notRequestable" });
      expect(fetch).not.toHaveBeenCalled();
    },
  );

  test("returns undefined for an unknown gig", async ({ db }) => {
    const { context } = await discordWith(db);

    const result = await sendRequestNow(db, faker.string.uuid(), context);

    expect(result).toBeUndefined();
  });
});
