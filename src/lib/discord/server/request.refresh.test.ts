import { describe, expect } from "vitest";

import { changeStatus } from "#lib/gig/server/gigStatus.service.js";
import { answerGig } from "#lib/gig/server/rsvp.service.js";
import type { GigId } from "#lib/ids.js";
import { toDay } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { discordWith, fakeClient, saveDiscordSettings } from "./fakeDiscord";
import type { Posted } from "./fakeDiscord";
import { announceRequest, refreshRequestMessage, sendRequestNow } from "./request.service";

async function postedRequest(db: Db, gigId: GigId) {
  const discord = await discordWith(db);
  await announceRequest(db, gigId, discord.context);
  return discord;
}

function fieldValue(body: Posted | undefined, name: string): string | undefined {
  return body?.embeds[0]?.fields.find((entry) => entry.name === name)?.value;
}

describe("refreshRequestMessage", () => {
  test("edits the posted request with the current answers", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig({ status: "pending", date: "2027-06-12" });
    const user = await insertUser();
    const { context, edited, url, messageId } = await postedRequest(db, gig.id);
    await answerGig(db, { gigId: gig.id, userId: user.id, answer: "no" });

    await refreshRequestMessage(db, gig.id, context);

    expect(edited[0]?.url).toBe(`${url}/messages/${messageId}`);
    expect(fieldValue(edited[0]?.body, "Dabei?")).toContain(`❌ ${user.name}`);
  });

  test("edits without pinging anyone again", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending", date: "2027-06-12" });
    const { context, edited } = await postedRequest(db, gig.id);

    await refreshRequestMessage(db, gig.id, context);

    expect(edited[0]?.body.content.startsWith("@everyone")).toBe(false);
    expect(edited[0]?.body.allowed_mentions).toStrictEqual({ parse: [] });
  });

  test("shows the decision in the footer", async ({ db, insertGig, insertUser }) => {
    const gig = await insertGig({ status: "pending", date: "2027-06-12" });
    const user = await insertUser();
    const { context, edited } = await postedRequest(db, gig.id);
    const confirm = { id: gig.id, userId: user.id, reason: "", today: toDay(gig.date) };
    await changeStatus(db, { ...confirm, to: "confirmed" });

    await refreshRequestMessage(db, gig.id, context);

    expect(edited[0]?.body.embeds[0]?.footer.text).toBe("Gaffa · Bestätigt");
  });

  test("edits even after request pings were switched off", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending", date: "2027-06-12" });
    const { context, edited, url } = await postedRequest(db, gig.id);
    await saveDiscordSettings(db, { discordWebhookUrl: url, discordRequestPing: false });

    await refreshRequestMessage(db, gig.id, context);

    expect(edited).toHaveLength(1);
  });

  test("does nothing for a request that was never posted", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending", date: "2027-06-12" });
    const { context, fetch } = await discordWith(db);

    await refreshRequestMessage(db, gig.id, context);

    expect(fetch).not.toHaveBeenCalled();
  });

  test("does nothing once the webhook is removed", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending", date: "2027-06-12" });
    await postedRequest(db, gig.id);
    await saveDiscordSettings(db, { discordWebhookUrl: "" });
    const later = fakeClient();

    await refreshRequestMessage(db, gig.id, later.context);

    expect(later.fetch).not.toHaveBeenCalled();
  });

  test("forgets a message that was deleted in Discord", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending", date: "2027-06-12" });
    await postedRequest(db, gig.id);
    await refreshRequestMessage(db, gig.id, fakeClient(200, 404).context);
    const later = fakeClient();

    await refreshRequestMessage(db, gig.id, later.context);

    expect(later.fetch).not.toHaveBeenCalled();
  });

  test("keeps the message when an edit fails", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending", date: "2027-06-12" });
    await postedRequest(db, gig.id);
    await refreshRequestMessage(db, gig.id, fakeClient(200, 500).context);
    const later = fakeClient();

    await refreshRequestMessage(db, gig.id, later.context);

    expect(later.edited).toHaveLength(1);
  });

  test("edits the message a manual send posted after a failed post", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending", date: "2027-06-12" });
    await discordWith(db);
    await announceRequest(db, gig.id, fakeClient(500).context);
    const sent = fakeClient();
    await sendRequestNow(db, gig.id, sent.context);

    await refreshRequestMessage(db, gig.id, sent.context);

    expect(sent.edited[0]?.url).toContain(`/messages/${sent.messageId}`);
  });

  test("ignores an unknown gig", async ({ db }) => {
    const { context, fetch } = await discordWith(db);

    await refreshRequestMessage(db, fakeId("gig"), context);

    expect(fetch).not.toHaveBeenCalled();
  });
});
