import type { GigDetail } from "#lib/gig/gig.types.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import {
  claimRequestPost,
  forgetRequestMessage,
  listOpenRequestPosts,
  releaseRequestPost,
  requestMessageId,
  storeRequestMessage,
} from "#lib/gig/server/gigNotice.service.js";
import type { GigId } from "#lib/ids.js";
import { currentDay, dayText } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import type { DiscordConfig } from "#lib/settings/server/discordConfig.js";
import { getDiscordConfig } from "#lib/settings/server/settings.service.js";
import { listMembers } from "#lib/user/server/user.service.js";

import { requestStatus, toRequestMessage } from "../request";
import { withComingEngineers } from "./comingEngineers";
import type { ReminderContext, SendResult } from "./reminder.service";
import { editWebhookMessage, postWebhookMessage } from "./webhook";

async function requestMessage(
  db: Db,
  gig: GigDetail,
  context: ReminderContext,
  { locale, color }: Pick<DiscordConfig, "locale" | "color">,
) {
  return toRequestMessage(await withComingEngineers(db, gig), {
    locale,
    gigUrl: context.gigUrl(gig.id),
    members: await listMembers(db),
    color,
  });
}

async function postRequest(
  db: Db,
  gig: GigDetail,
  context: ReminderContext,
  config: DiscordConfig,
): Promise<boolean> {
  const message = await requestMessage(db, gig, context, config);
  const posted = await postWebhookMessage(config.webhookUrl, message, context.client);
  if (posted.ok && posted.messageId !== null) {
    await storeRequestMessage(db, gig.id, posted.messageId);
  }
  return posted.ok;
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

export async function announceRequest(db: Db, id: GigId, context: ReminderContext): Promise<void> {
  try {
    const [gig, config] = await Promise.all([getGig(db, id), getDiscordConfig(db)]);
    const today = dayText(currentDay(context.now));
    if (gig !== undefined && gig.basics.date >= today && isUnsent(gig, config)) {
      await claimAndPost(db, gig, context, config);
    }
  } catch (error: unknown) {
    console.error("Discord request failed", error);
  }
}

export async function sendRequestNow(
  db: Db,
  id: GigId,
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

async function editRequestMessage(db: Db, id: GigId, context: ReminderContext): Promise<void> {
  const [messageId, config, gig] = await Promise.all([
    requestMessageId(db, id),
    getDiscordConfig(db),
    getGig(db, id),
  ]);
  if (messageId === null || config.webhookUrl === "" || gig === undefined) {
    return;
  }
  const message = await requestMessage(db, gig, context, config);
  const edited = await editWebhookMessage(config.webhookUrl, messageId, message, context.client);
  if (edited === "gone") {
    await forgetRequestMessage(db, id);
  }
}

const refreshes = new Map<GigId, Promise<unknown>>();

async function afterPrevious(previous: Promise<unknown> | undefined, edit: () => Promise<unknown>) {
  await Promise.allSettled(previous === undefined ? [] : [previous]);
  await edit();
}

export async function refreshRequestMessage(
  db: Db,
  id: GigId,
  context: ReminderContext,
): Promise<void> {
  const current = afterPrevious(refreshes.get(id), () => editRequestMessage(db, id, context));
  refreshes.set(id, current);
  try {
    await current;
  } finally {
    if (refreshes.get(id) === current) {
      refreshes.delete(id);
    }
  }
}

export async function refreshOpenRequests(db: Db, context: ReminderContext): Promise<void> {
  for (const id of await listOpenRequestPosts(db, currentDay(context.now))) {
    // oxlint-disable-next-line no-await-in-loop -- Discord limits how fast a webhook takes edits
    await refreshRequestMessage(db, id, context);
  }
}
