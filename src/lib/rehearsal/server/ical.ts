import { getIntlayer } from "intlayer";

import type { Locale } from "#lib/i18n/locale.js";
import {
  descriptionText,
  escapeText,
  rosterBlock,
  stampLine,
  timedLines,
} from "#lib/ical/server/ical.js";
import type { RehearsalId } from "#lib/ids.js";
import type { Member } from "#lib/user/user.types.js";

import { lastDay } from "../rehearsal";
import type { Rehearsal } from "../rehearsal.types";

export type RehearsalEventOptions = {
  now: Temporal.Instant;
  rehearsalUrl: (id: RehearsalId) => string;
  locale: Locale;
  members: readonly Member[];
};

function eventLines(
  rehearsal: Rehearsal,
  { now, rehearsalUrl, locale, members }: RehearsalEventOptions,
): string[] {
  const texts = getIntlayer("ical", locale);
  const word = getIntlayer("rehearsal", locale).rehearsal;
  const title = rehearsal.place === "" ? word : `${word} · ${rehearsal.place}`;
  const description = descriptionText([
    rehearsal.notes === "" ? [] : [rehearsal.notes],
    rosterBlock(members, rehearsal.rsvps, texts.whoIsIn),
  ]);
  return [
    "BEGIN:VEVENT",
    `UID:rehearsal-${rehearsal.id}@gaffa`,
    stampLine(now),
    ...timedLines({ ...rehearsal, endDate: lastDay(rehearsal) }),
    `SUMMARY:${escapeText(rehearsal.cancelled ? texts.cancelled({ title }) : title)}`,
    ...(rehearsal.place === "" ? [] : [`LOCATION:${escapeText(rehearsal.place)}`]),
    `URL:${rehearsalUrl(rehearsal.id)}`,
    `STATUS:${rehearsal.cancelled ? "CANCELLED" : "CONFIRMED"}`,
    `DESCRIPTION:${escapeText(description)}`,
    "END:VEVENT",
  ];
}

export function rehearsalEvents(
  rehearsals: readonly Rehearsal[],
  options: RehearsalEventOptions,
): string[][] {
  return rehearsals.map((rehearsal) => eventLines(rehearsal, options));
}
