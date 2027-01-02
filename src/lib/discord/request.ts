import type { GigStatus } from "#lib/enums.js";
import { formatter, todayIso } from "#lib/format.js";
import { gigLabel } from "#lib/gig/calendar.js";
import type { GigDetail } from "#lib/gig/gig.types.js";
import type { Locale } from "#lib/i18n/locale.js";
import type { Member } from "#lib/user/user.types.js";

import type { RequestPlan } from "./discord.types";
import {
  embedTitle,
  field,
  noMentions,
  rsvpField,
  rsvpUrl,
  soundEngineersField,
  textsOf,
  venueField,
} from "./reminder";
import type { DiscordField, DiscordMessage, Texts } from "./reminder";

export type RequestOptions = {
  locale: Locale;
  gigUrl: string;
  members: readonly Member[];
  color: number;
};

export type RequestStatus = { kind: "unsent" } | { kind: "sent"; on: string };

type RequestCandidate = { status: GigStatus; requestAnnouncedAt: Date | null };

type RequestConfig = { connected: boolean; requestPing: boolean };

type RequestPlanConfig = RequestConfig & { answerReminder: boolean; answerReminderDays: number };

function answerByField(gig: GigDetail, texts: Texts, locale: Locale): DiscordField | null {
  const { answerBy } = gig.basics;
  return answerBy === null ? null : field(texts.request.answerBy, formatter(locale).date(answerBy));
}

function fieldsOf(gig: GigDetail, { locale, members }: RequestOptions, texts: Texts) {
  return [
    field(texts.date, formatter(locale).date(gig.basics.date)),
    answerByField(gig, texts, locale),
    venueField(gig, texts),
    soundEngineersField(gig, texts),
    rsvpField(gig, members, texts),
  ].filter((entry): entry is DiscordField => entry !== null);
}

export function toRequestMessage(gig: GigDetail, options: RequestOptions): DiscordMessage {
  const texts = textsOf(options.locale);
  const title = gigLabel({ title: gig.basics.title, venue: gig.venue });
  const url = rsvpUrl(options.gigUrl);
  return {
    content: `**${texts.request.lead}:** ${texts.request.question({ title })}`,
    embeds: [
      {
        title: embedTitle(gig),
        url,
        description: `[${texts.request.answer}](${url})`,
        color: options.color,
        fields: fieldsOf(gig, options, texts),
        footer: { text: `Gaffa · ${texts.gigStatus[gig.basics.status]}` },
      },
    ],
    allowed_mentions: noMentions,
  };
}

export function requestPlan(config: RequestPlanConfig): RequestPlan {
  if (!config.connected || !config.requestPing) {
    return null;
  }
  return { reminderDays: config.answerReminder ? config.answerReminderDays : null };
}

export function requestStatus(gig: RequestCandidate, config: RequestConfig): RequestStatus | null {
  if (!config.connected || !config.requestPing || gig.status !== "pending") {
    return null;
  }
  return gig.requestAnnouncedAt === null
    ? { kind: "unsent" }
    : { kind: "sent", on: todayIso(gig.requestAnnouncedAt) };
}
