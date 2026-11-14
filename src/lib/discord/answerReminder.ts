import type { GigStatus } from "#lib/enums.js";
import { addDays, daysUntil, formatter, timeNow, todayIso } from "#lib/format.js";
import { gigLabel } from "#lib/gig/calendar.js";
import type { GigDetail } from "#lib/gig/gig.types.js";
import type { Locale } from "#lib/i18n/locale.js";
import { rsvpRoster } from "#lib/rsvp/roster.js";
import type { MemberRsvp } from "#lib/rsvp/roster.js";
import type { Member } from "#lib/user/user.types.js";

import type { AnswerReminderSchedule } from "./discord.types";
import {
  brandColor,
  field,
  mentionOf,
  rsvpField,
  rsvpUrl,
  runTime,
  textsOf,
  venueField,
} from "./reminder";
import type { DiscordField, DiscordMessage } from "./reminder";

export type AnswerReminderCandidate = {
  status: GigStatus;
  answerBy: string | null;
  answerReminderSentAt: Date | null;
  rsvps: readonly MemberRsvp[];
};

export type AnswerReminderOptions = {
  locale: Locale;
  gigUrl: string;
  members: readonly Member[];
  pingEveryone: boolean;
};

export function openNames(members: readonly Member[], rsvps: readonly MemberRsvp[]): string[] {
  return rsvpRoster(members, rsvps)
    .filter((entry) => entry.answer === null)
    .map((entry) => entry.name);
}

export function isAnswerReminderDue(
  gig: AnswerReminderCandidate,
  members: readonly Member[],
  today: string,
  leadDays: number,
): boolean {
  if (gig.status !== "pending" || gig.answerBy === null || gig.answerReminderSentAt !== null) {
    return false;
  }
  const days = daysUntil(gig.answerBy, today);
  return days >= 0 && days <= leadDays && openNames(members, gig.rsvps).length > 0;
}

function plannedDay(answerBy: string, now: Date, leadDays: number): string | null {
  const today = todayIso(now);
  const earliest = timeNow(now) < runTime ? today : addDays(today, 1);
  const planned = addDays(answerBy, -leadDays);
  const on = planned < earliest ? earliest : planned;
  return on > answerBy ? null : on;
}

export function answerReminderSchedule(
  gig: AnswerReminderCandidate,
  members: readonly Member[],
  now: Date,
  leadDays: number,
): AnswerReminderSchedule | null {
  if (gig.status !== "pending") {
    return null;
  }
  if (gig.answerReminderSentAt !== null) {
    return { kind: "sent", on: todayIso(gig.answerReminderSentAt) };
  }
  if (gig.answerBy === null || openNames(members, gig.rsvps).length === 0) {
    return null;
  }
  const on = plannedDay(gig.answerBy, now, leadDays);
  return on === null ? null : { kind: "planned", on };
}

export function answerReminderFor(
  gig: GigDetail,
  members: readonly Member[],
  now: Date,
  leadDays: number | null,
): AnswerReminderSchedule | null {
  if (leadDays === null) {
    return null;
  }
  const { answerReminderSentAt, rsvps } = gig;
  return answerReminderSchedule(
    { ...gig.basics, answerReminderSentAt, rsvps },
    members,
    now,
    leadDays,
  );
}

export function toAnswerReminderMessage(
  gig: GigDetail,
  { locale, gigUrl, members, pingEveryone }: AnswerReminderOptions,
): DiscordMessage {
  const texts = textsOf(locale);
  const answerUrl = rsvpUrl(gigUrl);
  const date = formatter(locale).date(gig.basics.answerBy ?? gig.basics.date);
  const lead = `**${texts.answerReminder.lead({ date })}** ${openNames(members, gig.rsvps).join(", ")}`;
  const mention = mentionOf(pingEveryone);
  const fields = [
    field(texts.date, formatter(locale).date(gig.basics.date)),
    venueField(gig, texts),
    rsvpField(gig, members, texts),
  ].filter((entry): entry is DiscordField => entry !== null);
  return {
    content: `${mention.prefix}${lead}`,
    embeds: [
      {
        title: gigLabel({ title: gig.basics.title, venue: gig.venue }),
        url: answerUrl,
        description: `[${texts.request.answer}](${answerUrl})`,
        color: brandColor,
        fields,
        footer: { text: `GigOrga · ${texts.answerReminder.footer}` },
      },
    ],
    allowed_mentions: mention.allowedMentions,
  };
}
