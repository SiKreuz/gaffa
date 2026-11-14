import type { GigDetail } from "#lib/gig/gig.types.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { claimRequestPost, releaseRequestPost } from "#lib/gig/server/gigNotice.service.js";
import type { Db } from "#lib/server/db.js";
import type { DiscordConfig } from "#lib/settings/server/discordConfig.js";
import { getDiscordConfig } from "#lib/settings/server/settings.service.js";
import { listMembers } from "#lib/user/server/user.service.js";

import { requestStatus, toRequestMessage } from "../request";
import type { ReminderContext, SendResult } from "./reminder.service";
import { postWebhook } from "./webhook";

async function postRequest(
  db: Db,
  gig: GigDetail,
  context: ReminderContext,
  config: DiscordConfig,
): Promise<boolean> {
  const message = toRequestMessage(gig, {
    locale: config.locale,
    gigUrl: context.gigUrl(gig.id),
    members: await listMembers(db),
    pingEveryone: config.pingEveryone,
  });
  return postWebhook(config.webhookUrl, message, context.client);
}

async function claimAndPost(
  db: Db,
  gig: GigDetail,
  context: ReminderContext,
  config: DiscordConfig,
): Promise<"posted" | "taken" | "failed"> {
  if (!(await claimRequestPost(db, gig.id, context.now))) {
    return "taken";
  }
  const sent = await postRequest(db, gig, context, config).catch((error: unknown) => {
    console.error("Discord request failed", error);
    return false;
  });
  if (!sent) {
    await releaseRequestPost(db, gig.id);
  }
  return sent ? "posted" : "failed";
}

function isUnsent(gig: GigDetail, config: DiscordConfig): boolean {
  const candidate = { status: gig.basics.status, requestAnnouncedAt: gig.requestAnnouncedAt };
  const settings = { connected: config.webhookUrl !== "", requestPing: config.requestPing };
  return requestStatus(candidate, settings)?.kind === "unsent";
}

export async function announceRequest(db: Db, id: string, context: ReminderContext): Promise<void> {
  try {
    const [gig, config] = await Promise.all([getGig(db, id), getDiscordConfig(db)]);
    if (gig !== undefined && isUnsent(gig, config)) {
      await claimAndPost(db, gig, context, config);
    }
  } catch (error: unknown) {
    console.error("Discord request failed", error);
  }
}

export async function sendRequestNow(
  db: Db,
  id: string,
  context: ReminderContext,
): Promise<SendResult | undefined> {
  const [gig, config] = await Promise.all([getGig(db, id), getDiscordConfig(db)]);
  if (gig === undefined) {
    return undefined;
  }
  if (gig.basics.status !== "pending") {
    return { ok: false, message: "notRequestable" };
  }
  if (config.webhookUrl === "") {
    return { ok: false, message: "discordFailed" };
  }
  const outcome = await claimAndPost(db, gig, context, config);
  return outcome === "failed" ? { ok: false, message: "discordFailed" } : { ok: true };
}
