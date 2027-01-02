import type { GigDetail } from "#lib/gig/gig.types.js";
import { getGig, withDetail } from "#lib/gig/server/gig.service.js";
import { toGigDetail } from "#lib/gig/server/gigDetail.mapper.js";
import type { GigId } from "#lib/ids.js";
import { currentDay, dayText } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";
import type { ErrorMessage } from "#lib/server/forms.js";
import { getDiscordConfig, getDiscordWebhookUrl } from "#lib/settings/server/settings.service.js";
import { listMembers } from "#lib/user/server/user.service.js";

import { isReminded, remindedStatuses, toDiscordMessage } from "../reminder";
import { withComingEngineers } from "./comingEngineers";
import { isDue, reminderWindowEnd } from "./reminderSchedule";
import { postWebhook } from "./webhook";
import type { WebhookClient } from "./webhook";

export type ReminderContext = {
  client: WebhookClient;
  now: Temporal.Instant;
  gigUrl: (id: GigId) => string;
};

export type ReminderRun = { sent: number; failed: number };

export type SendResult = { ok: true } | { ok: false; message: ErrorMessage };

export async function listDueGigs(
  db: Reader,
  today: Temporal.PlainDate,
  reminderDays: number,
): Promise<GigDetail[]> {
  const rows = await withDetail(db)
    .where((gig) => gig.announcedAt.isNull())
    .where((gig) => gig.date.gte(today))
    .where((gig) => gig.date.lte(reminderWindowEnd(today, reminderDays)))
    .all();
  return rows
    .map((row) => toGigDetail(row))
    .filter((gig) => isDue({ ...gig.basics, announcedAt: gig.announcedAt }, today, reminderDays));
}

async function markAnnounced(db: Db, id: GigId, at: Temporal.Instant): Promise<void> {
  await transaction(db, (tx) => tx.orm.Gig.where({ id }).updateFirst({ announcedAt: at }));
}

type Delivery = { url: string; test: boolean };

async function postReminder(
  db: Db,
  gig: GigDetail,
  context: ReminderContext,
  { url, test }: Delivery,
): Promise<boolean> {
  const [{ locale, color }, members] = await Promise.all([getDiscordConfig(db), listMembers(db)]);
  const message = toDiscordMessage(await withComingEngineers(db, gig), {
    locale,
    today: dayText(currentDay(context.now)),
    gigUrl: context.gigUrl(gig.id),
    members,
    test,
    color,
  });
  return postWebhook(url, message, context.client);
}

async function announce(
  db: Db,
  gig: GigDetail,
  context: ReminderContext,
  url: string,
): Promise<boolean> {
  const sent = await postReminder(db, gig, context, { url, test: false });
  if (sent) {
    await markAnnounced(db, gig.id, context.now);
  }
  return sent;
}

export async function sendReminders(
  db: Db,
  context: ReminderContext,
): Promise<ReminderRun | undefined> {
  const { webhookUrl: url, reminderDays } = await getDiscordConfig(db);
  if (url === "") {
    return undefined;
  }
  const gigs = await listDueGigs(db, currentDay(context.now), reminderDays);
  const results = await Promise.all(gigs.map((gig) => announce(db, gig, context, url)));
  const sent = results.filter(Boolean).length;
  return { sent, failed: results.length - sent };
}

async function nextRemindedGig(
  db: Reader,
  today: Temporal.PlainDate,
): Promise<GigDetail | undefined> {
  const row = await withDetail(db)
    .where((gig) => gig.status.in([...remindedStatuses]))
    .where((gig) => gig.date.gte(today))
    .orderBy((gig) => gig.date.asc())
    .first();
  return row ? toGigDetail(row) : undefined;
}

export async function sendTestReminder(db: Db, context: ReminderContext): Promise<SendResult> {
  const gig = await nextRemindedGig(db, currentDay(context.now));
  if (!gig) {
    return { ok: false, message: "noUpcomingGig" };
  }
  const url = await getDiscordWebhookUrl(db);
  const sent = await postReminder(db, gig, context, { url, test: true });
  return sent ? { ok: true } : { ok: false, message: "discordFailed" };
}

export async function announceGig(
  db: Db,
  id: GigId,
  context: ReminderContext,
): Promise<SendResult | undefined> {
  const gig = await getGig(db, id);
  if (!gig) {
    return undefined;
  }
  const isPast = gig.basics.date < dayText(currentDay(context.now));
  if (isPast || !isReminded(gig.basics.status)) {
    return { ok: false, message: "notAnnounceable" };
  }
  const url = await getDiscordWebhookUrl(db);
  return (await announce(db, gig, context, url))
    ? { ok: true }
    : { ok: false, message: "discordFailed" };
}
