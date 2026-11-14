import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { changeStatus } from "#lib/gig/server/gigStatus.service.js";
import { answerGig } from "#lib/gig/server/rsvp.service.js";
import type { Db } from "#lib/server/db.js";
import { buildDiscordSettingsInput, test } from "#lib/server/testing.js";
import { updateDiscordSettings } from "#lib/settings/server/settings.service.js";

import { discordWith, fakeClient } from "./fakeDiscord";
import type { Posted } from "./fakeDiscord";
import { announceRequest, refreshRequestMessage, sendRequestNow } from "./request.service";

async function postedRequest(db: Db, gigId: string) {
  const discord = await discordWith(db, { discordPingEveryone: true });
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
    const gig = await insertGig({ status: "pending" });
    const user = await insertUser();
    const { context, edited, url, messageId } = await postedRequest(db, gig.id);
    await answerGig(db, { gigId: gig.id, userId: user.id, answer: "no" });

    await refreshRequestMessage(db, gig.id, context);

    expect(edited[0]?.url).toBe(`${url}/messages/${messageId}`);
    expect(fieldValue(edited[0]?.body, "Dabei?")).toContain(`❌ ${user.name}`);
  });

  test("edits without pinging anyone again", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    const { context, edited } = await postedRequest(db, gig.id);

    await refreshRequestMessage(db, gig.id, context);

    expect(edited[0]?.body.content.startsWith("@everyone")).toBe(false);
    expect(edited[0]?.body.allowed_mentions).toStrictEqual({ parse: [] });
  });

  test("shows the decision in the footer", async ({ db, insertGig, insertUser }) => {
    const gig = await insertGig({ status: "pending" });
    const user = await insertUser();
    const { context, edited } = await postedRequest(db, gig.id);
    const confirm = { id: gig.id, userId: user.id, reason: "", today: gig.date };
    await changeStatus(db, { ...confirm, to: "confirmed" });

    await refreshRequestMessage(db, gig.id, context);

    expect(edited[0]?.body.embeds[0]?.footer.text).toBe("GigOrga · Bestätigt");
  });

  test("edits even after request pings were switched off", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    const { context, edited, url } = await postedRequest(db, gig.id);
    const pingsOff = buildDiscordSettingsInput({
      discordWebhookUrl: url,
      discordRequestPing: false,
    });
    await updateDiscordSettings(db, pingsOff);

    await refreshRequestMessage(db, gig.id, context);

    expect(edited).toHaveLength(1);
  });

  test("does nothing for a request that was never posted", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    const { context, fetch } = await discordWith(db);

    await refreshRequestMessage(db, gig.id, context);

    expect(fetch).not.toHaveBeenCalled();
  });

  test("does nothing once the webhook is removed", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    await postedRequest(db, gig.id);
    await updateDiscordSettings(db, buildDiscordSettingsInput({ discordWebhookUrl: "" }));
    const later = fakeClient();

    await refreshRequestMessage(db, gig.id, later.context);

    expect(later.fetch).not.toHaveBeenCalled();
  });

  test("forgets a message that was deleted in Discord", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    await postedRequest(db, gig.id);
    await refreshRequestMessage(db, gig.id, fakeClient(200, 404).context);
    const later = fakeClient();

    await refreshRequestMessage(db, gig.id, later.context);

    expect(later.fetch).not.toHaveBeenCalled();
  });

  test("keeps the message when an edit fails", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    await postedRequest(db, gig.id);
    await refreshRequestMessage(db, gig.id, fakeClient(200, 500).context);
    const later = fakeClient();

    await refreshRequestMessage(db, gig.id, later.context);

    expect(later.edited).toHaveLength(1);
  });

  test("edits the message a manual send posted after a failed post", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "pending" });
    await discordWith(db);
    await announceRequest(db, gig.id, fakeClient(500).context);
    const sent = fakeClient();
    await sendRequestNow(db, gig.id, sent.context);

    await refreshRequestMessage(db, gig.id, sent.context);

    expect(sent.edited[0]?.url).toContain(`/messages/${sent.messageId}`);
  });

  test("ignores an unknown gig", async ({ db }) => {
    const { context, fetch } = await discordWith(db);

    await refreshRequestMessage(db, faker.string.uuid(), context);

    expect(fetch).not.toHaveBeenCalled();
  });
});
