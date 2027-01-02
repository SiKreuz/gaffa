import { getIntlayer } from "intlayer";

import type { GigStatus } from "#lib/enums.js";
import { daysUntil, formatter, mapsSearchUrl, timeNow, todayIso } from "#lib/format.js";
import { gigLabel } from "#lib/gig/calendar.js";
import { timesOf } from "#lib/gig/daysheet.js";
import type { GigDetail, TimetableEntry } from "#lib/gig/gig.types.js";
import { membersWithIds, spotLabel } from "#lib/hospitality/accommodation.js";
import type { Locale } from "#lib/i18n/locale.js";
import { rosterLines } from "#lib/rsvp/roster.js";
import type { Member } from "#lib/user/user.types.js";

export const reminderDaysRange = { min: 0, max: 60 } as const;

export const answerReminderDaysRange = { min: 1, max: 14 } as const;

const daysInAWeek = 7;

export type ReminderTiming = { days: number; time: string };

export const rsvpUrl = (gigUrl: string) => `${gigUrl}#rsvp`;

export const remindedStatuses = ["confirmed"] as const satisfies GigStatus[];

const reminderStatuses: ReadonlySet<GigStatus> = new Set(remindedStatuses);

export type DiscordField = { name: string; value: string; inline: boolean };

type DiscordEmbed = {
  title: string;
  url: string;
  description?: string;
  color: number;
  fields: DiscordField[];
  footer: { text: string };
};

type AllowedMentions = { parse: [] };

export type DiscordMessage = {
  content: string;
  embeds: DiscordEmbed[];
  allowed_mentions: AllowedMentions;
};

export type ReminderOptions = {
  locale: Locale;
  today: string;
  gigUrl: string;
  members: readonly Member[];
  test: boolean;
  color: number;
};

export const noMentions: AllowedMentions = { parse: [] };

export type Texts = ReturnType<typeof textsOf>;

type DueCandidate = { date: string; status: GigStatus; announcedAt: Date | null };

export function textsOf(locale: Locale) {
  return getIntlayer("discord", locale);
}

export function isReminded(status: GigStatus): boolean {
  return reminderStatuses.has(status);
}

function shiftDays(date: string, days: number): string {
  const shifted = new Date(`${date}T00:00:00Z`);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return shifted.toISOString().slice(0, 10);
}

export type ReminderStatus =
  | { kind: "planned"; on: string }
  | { kind: "due"; today: boolean }
  | { kind: "missed" }
  | { kind: "sent"; on: string; past: boolean };

export function reminderStatus(
  gig: DueCandidate,
  now: Date,
  { days: reminderDays, time }: ReminderTiming,
): ReminderStatus | null {
  if (!isReminded(gig.status)) {
    return null;
  }
  const days = daysUntil(gig.date, todayIso(now));
  if (gig.announcedAt !== null) {
    return { kind: "sent", on: todayIso(gig.announcedAt), past: days < 0 };
  }
  if (days < 0) {
    return null;
  }
  if (days > reminderDays) {
    return { kind: "planned", on: shiftDays(gig.date, -reminderDays) };
  }
  const beforeRun = timeNow(now) < time;
  if (days === 0 && !beforeRun) {
    return { kind: "missed" };
  }
  return { kind: "due", today: beforeRun };
}

function when(days: number, texts: Texts): string {
  if (days === 0) {
    return texts.today;
  }
  if (days === 1) {
    return texts.tomorrow;
  }
  return days === daysInAWeek ? texts.inAWeek : texts.inDays({ count: days });
}

const titleLimit = 256;

const fieldValueLimit = 1024;

const cut = (text: string, limit: number) =>
  text.length > limit ? `${text.slice(0, limit - 1).replace(/[\uD800-\uDBFF]$/u, "")}…` : text;

export const embedTitle = ({ basics, venue }: Pick<GigDetail, "basics" | "venue">) =>
  cut(gigLabel({ title: basics.title, venue }), titleLimit);

export const field = (name: string, value: string, inline = true): DiscordField => ({
  name,
  value: cut(value, fieldValueLimit),
  inline,
});

export function venueField(gig: GigDetail, texts: Texts): DiscordField | null {
  if (!gig.venue) {
    return null;
  }
  const { name, address, city } = gig.venue;
  const place = [name, address, city].filter((part) => part !== "").join(", ");
  const linked = `${place} · [${texts.map}](${mapsSearchUrl(place)})`;
  return field(texts.venue, linked.length > fieldValueLimit ? place : linked);
}

function entryText({ kind, label }: TimetableEntry, texts: Texts): string {
  const kindText = texts.timetableKind[kind];
  if (kind === "other") {
    return label === "" ? kindText : label;
  }
  return kind === "support" && label !== "" ? `${kindText} · ${label}` : kindText;
}

function timetableField(gig: GigDetail, texts: Texts): DiscordField | null {
  const rows = timesOf(gig.timetable).map((entry) => ({
    entry,
    text: entryText(entry, texts).replaceAll("`", "'"),
  }));
  if (rows.length === 0) {
    return null;
  }
  const width = Math.max(...rows.map((row) => row.text.length));
  const lines = rows.map(({ entry, text }) =>
    `${entry.start}  ${text.padEnd(width)}${entry.fixed ? "  📌" : ""}`.trimEnd(),
  );
  return field(texts.timetable, ["```", ...lines, "```"].join("\n"), false);
}

function driveField(gig: GigDetail, texts: Texts, locale: Locale): DiscordField | null {
  const { distanceKm, durationMin } = gig.travel;
  if (distanceKm === null) {
    return null;
  }
  const parts = [`${Math.round(distanceKm)} km`];
  if (durationMin !== null) {
    parts.push(formatter(locale).duration(durationMin));
  }
  return field(texts.drive, parts.join(" · "));
}

function spotLine(
  spot: GigDetail["accommodation"]["spots"][number],
  position: number,
  members: readonly Member[],
  texts: Texts,
): string {
  const label = spotLabel(spot, position, {
    type: (type) => texts.lodgingType[type],
    numbered: (number) => texts.numbered({ number }),
  });
  const names = membersWithIds(members, spot.guestIds).map((member) => member.name);
  return names.length === 0 ? label : `${label} (${names.join(", ")})`;
}

function accommodationField(
  gig: GigDetail,
  members: readonly Member[],
  texts: Texts,
): DiscordField | null {
  const { notNeeded, spots } = gig.accommodation;
  if (notNeeded || spots.length === 0) {
    return null;
  }
  const guests = [...members, ...gig.tech.soundEngineers];
  return field(
    texts.accommodation,
    spots.map((spot, position) => spotLine(spot, position, guests, texts)).join("\n"),
  );
}

function cateringField(gig: GigDetail, texts: Texts): DiscordField | null {
  return gig.hospitality.catering ? field(texts.catering, texts.cateringIncluded) : null;
}

export function soundEngineersField(gig: GigDetail, texts: Texts): DiscordField | null {
  const names = gig.tech.soundEngineers.map((engineer) => engineer.name);
  return names.length === 0 ? null : field(texts.soundEngineers, names.join(", "));
}

export function rsvpField(
  gig: GigDetail,
  members: readonly Member[],
  texts: Texts,
): DiscordField | null {
  const value = rosterLines(members, gig.rsvps).join("   ");
  return value === "" ? null : field(texts.whoIsIn, value, false);
}

function fieldsOf(gig: GigDetail, { locale, members }: ReminderOptions, texts: Texts) {
  return [
    field(texts.date, formatter(locale).date(gig.basics.date)),
    venueField(gig, texts),
    timetableField(gig, texts),
    driveField(gig, texts, locale),
    accommodationField(gig, members, texts),
    cateringField(gig, texts),
    soundEngineersField(gig, texts),
    rsvpField(gig, members, texts),
  ].filter((entry): entry is DiscordField => entry !== null);
}

export function toDiscordMessage(gig: GigDetail, options: ReminderOptions): DiscordMessage {
  const texts = textsOf(options.locale);
  const title = gigLabel({ title: gig.basics.title, venue: gig.venue });
  const lead = `**${when(daysUntil(gig.basics.date, options.today), texts)}:** ${title}`;
  return {
    content: options.test ? `${texts.test} · ${lead}` : lead,
    embeds: [
      {
        title: embedTitle(gig),
        url: options.gigUrl,
        color: options.color,
        fields: fieldsOf(gig, options, texts),
        footer: { text: `Gaffa · ${texts.gigStatus[gig.basics.status]}` },
      },
    ],
    allowed_mentions: noMentions,
  };
}
