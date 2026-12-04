import type { GigStatus } from "#lib/enums.js";
import { formatter } from "#lib/format.js";
import { gigLabel } from "#lib/gig/calendar.js";
import type { GigDetail } from "#lib/gig/gig.types.js";
import type { Locale } from "#lib/i18n/locale.js";
import { rsvpRoster } from "#lib/rsvp/roster.js";
import type { MemberRsvp } from "#lib/rsvp/roster.js";
import { currentDay, currentTime, dayText, fromDate, toDay } from "#lib/server/clock.js";
import type { Member } from "#lib/user/user.types.js";

import type { AnswerReminderSchedule } from "../discord.types";
import { field, noMentions, rsvpField, rsvpUrl, textsOf, venueField } from "../reminder";
import type { DiscordField, DiscordMessage, ReminderTiming } from "../reminder";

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
  color: number;
};

export function openNames(members: readonly Member[], rsvps: readonly MemberRsvp[]): string[] {
  return rsvpRoster(members, rsvps)
    .filter((entry) => entry.answer === null)
    .map((entry) => entry.name);
}

export function isAnswerReminderDue(
  gig: AnswerReminderCandidate,
  members: readonly Member[],
  today: Temporal.PlainDate,
  leadDays: number,
): boolean {
  if (gig.status !== "pending" || gig.answerBy === null || gig.answerReminderSentAt !== null) {
    return false;
  }
  const { days } = today.until(toDay(gig.answerBy));
  return days >= 0 && days <= leadDays && openNames(members, gig.rsvps).length > 0;
}

const isBefore = (a: Temporal.PlainDate, b: Temporal.PlainDate) =>
  Temporal.PlainDate.compare(a, b) < 0;

function plannedDay(
  answerBy: string,
  now: Temporal.Instant,
  { days, time }: ReminderTiming,
): string | null {
  const today = currentDay(now);
  const beforeRun = Temporal.PlainTime.compare(currentTime(now), Temporal.PlainTime.from(time)) < 0;
  const earliest = beforeRun ? today : today.add({ days: 1 });
  const due = toDay(answerBy);
  const planned = due.subtract({ days });
  const on = isBefore(planned, earliest) ? earliest : planned;
  return isBefore(due, on) ? null : dayText(on);
}

export function answerReminderSchedule(
  gig: AnswerReminderCandidate,
  members: readonly Member[],
  now: Temporal.Instant,
  timing: ReminderTiming,
): AnswerReminderSchedule | null {
  if (gig.status !== "pending") {
    return null;
  }
  if (gig.answerReminderSentAt !== null) {
    return { kind: "sent", on: dayText(currentDay(fromDate(gig.answerReminderSentAt))) };
  }
  if (gig.answerBy === null || openNames(members, gig.rsvps).length === 0) {
    return null;
  }
  const on = plannedDay(gig.answerBy, now, timing);
  return on === null ? null : { kind: "planned", on };
}

export function answerReminderFor(
  gig: GigDetail,
  members: readonly Member[],
  now: Temporal.Instant,
  timing: ReminderTiming | null,
): AnswerReminderSchedule | null {
  if (timing === null) {
    return null;
  }
  const { answerReminderSentAt, rsvps } = gig;
  return answerReminderSchedule(
    { ...gig.basics, answerReminderSentAt, rsvps },
    members,
    now,
    timing,
  );
}

export function toAnswerReminderMessage(
  gig: GigDetail,
  { locale, gigUrl, members, color }: AnswerReminderOptions,
): DiscordMessage {
  const texts = textsOf(locale);
  const answerUrl = rsvpUrl(gigUrl);
  const date = formatter(locale).date(gig.basics.answerBy ?? gig.basics.date);
  const lead = `**${texts.answerReminder.lead({ date })}** ${openNames(members, gig.rsvps).join(", ")}`;
  const fields = [
    field(texts.date, formatter(locale).date(gig.basics.date)),
    venueField(gig, texts),
    rsvpField(gig, members, texts),
  ].filter((entry): entry is DiscordField => entry !== null);
  return {
    content: lead,
    embeds: [
      {
        title: gigLabel({ title: gig.basics.title, venue: gig.venue }),
        url: answerUrl,
        description: `[${texts.request.answer}](${answerUrl})`,
        color,
        fields,
        footer: { text: `Gaffa · ${texts.answerReminder.footer}` },
      },
    ],
    allowed_mentions: noMentions,
  };
}
