import { formatter } from "#lib/format.js";
import { gigLabel } from "#lib/gig/calendar.js";
import type { GigDetail } from "#lib/gig/gig.types.js";
import type { Locale } from "#lib/i18n/locale.js";
import type { Member } from "#lib/user/user.types.js";

import type { NoticeStatus } from "./notices";
import {
  embedTitle,
  field,
  noMentions,
  rsvpField,
  soundEngineersField,
  textsOf,
  venueField,
} from "./reminder";
import type { DiscordField, DiscordMessage, Texts } from "./reminder";

export type StatusNoticeOptions = {
  status: NoticeStatus;
  locale: Locale;
  gigUrl: string;
  members: readonly Member[];
  actorName: string;
};

const noticeColor = {
  confirmed: 3_908_957,
  declined: 8_422_542,
  cancelled: 15_548_997,
} as const satisfies Record<NoticeStatus, number>;

function sentenceOf(gig: GigDetail, status: NoticeStatus, texts: Texts, date: string): string {
  const title = gigLabel({ title: gig.basics.title, venue: gig.venue });
  if (status === "cancelled") {
    return texts.statusNotice.cancelled({ title, date });
  }
  return texts.statusNotice[status]({ title });
}

function fieldsOf(gig: GigDetail, options: StatusNoticeOptions, texts: Texts, date: string) {
  const { status, members } = options;
  return [
    field(texts.date, status === "cancelled" ? `~~${date}~~` : date),
    venueField(gig, texts),
    status === "confirmed" ? soundEngineersField(gig, texts) : null,
    status === "cancelled" ? null : rsvpField(gig, members, texts),
  ].filter((entry): entry is DiscordField => entry !== null);
}

export function toStatusNotice(gig: GigDetail, options: StatusNoticeOptions): DiscordMessage {
  const { status, gigUrl, actorName } = options;
  const texts = textsOf(options.locale);
  const date = formatter(options.locale).date(gig.basics.date);
  const by = texts.statusNotice.by({ status: texts.gigStatus[status], name: actorName });
  return {
    content: `**${texts.statusNotice.lead[status]}:** ${sentenceOf(gig, status, texts, date)}`,
    embeds: [
      {
        title: embedTitle(gig),
        url: gigUrl,
        ...(status === "confirmed"
          ? { description: `[${texts.statusNotice.open}](${gigUrl})` }
          : {}),
        color: noticeColor[status],
        fields: fieldsOf(gig, options, texts, date),
        footer: { text: `Gaffa · ${by}` },
      },
    ],
    allowed_mentions: noMentions,
  };
}
