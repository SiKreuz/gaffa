import { addDays, todayIso } from "#lib/format.js";
import type { GigDetail } from "#lib/gig/gig.types.js";
import {
  listPendingWithAnswerByBetween,
  markAnswerReminderSent,
} from "#lib/gig/server/gigNotice.service.js";
import { toDate } from "#lib/server/clock.js";
import type { Db, Reader } from "#lib/server/db.js";
import { getDiscordConfig } from "#lib/settings/server/settings.service.js";
import { listMembers } from "#lib/user/server/user.service.js";
import type { Member } from "#lib/user/user.types.js";

import { isAnswerReminderDue, toAnswerReminderMessage } from "../answerReminder";
import type { AnswerReminderOptions } from "../answerReminder";
import type { ReminderContext, ReminderRun } from "./reminder.service";
import { postWebhook } from "./webhook";

type Delivery = Omit<AnswerReminderOptions, "gigUrl"> & { webhookUrl: string };

export async function listAnswerReminderGigs(
  db: Reader,
  today: string,
  leadDays: number,
  members: readonly Member[],
): Promise<GigDetail[]> {
  const gigs = await listPendingWithAnswerByBetween(db, today, addDays(today, leadDays));
  return gigs.filter((gig) =>
    isAnswerReminderDue(
      { ...gig.basics, answerReminderSentAt: gig.answerReminderSentAt, rsvps: gig.rsvps },
      members,
      today,
      leadDays,
    ),
  );
}

async function remindOpenAnswers(
  db: Db,
  gig: GigDetail,
  context: ReminderContext,
  { webhookUrl, ...options }: Delivery,
): Promise<boolean> {
  const message = toAnswerReminderMessage(gig, { ...options, gigUrl: context.gigUrl(gig.id) });
  const sent = await postWebhook(webhookUrl, message, context.client);
  if (sent) {
    await markAnswerReminderSent(db, gig.id, context.now);
  }
  return sent;
}

export async function sendAnswerReminders(
  db: Db,
  context: ReminderContext,
): Promise<ReminderRun | undefined> {
  const config = await getDiscordConfig(db);
  if (config.webhookUrl === "") {
    return undefined;
  }
  if (!config.answerReminder) {
    return { sent: 0, failed: 0 };
  }
  const members = await listMembers(db);
  const gigs = await listAnswerReminderGigs(
    db,
    todayIso(toDate(context.now)),
    config.answerReminderDays,
    members,
  );
  const { webhookUrl, locale, color } = config;
  const delivery = { webhookUrl, locale, members, color };
  const results = await Promise.all(
    gigs.map((gig) => remindOpenAnswers(db, gig, context, delivery)),
  );
  const sent = results.filter(Boolean).length;
  return { sent, failed: results.length - sent };
}
