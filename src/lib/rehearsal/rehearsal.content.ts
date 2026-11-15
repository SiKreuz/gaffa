import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../common.content";

export default {
  key: "rehearsal",
  content: {
    start: t({ de: "Beginn", en: "Start" }),
    end: t({ de: "Ende", en: "End" }),
    place: t({ de: "Ort", en: "Place" }),
    note: commonContent.content.note,
    rehearsal: t({ de: "Probe", en: "Rehearsal" }),
    weekdayLabel: t({ de: "Wochentag", en: "Weekday" }),
    until: t({ de: "Bis (optional)", en: "Until (optional)" }),
    untilHint: t({
      de: "Leer lassen für eine endlose Serie.",
      en: "Leave empty for a series without an end.",
    }),
    every: {
      mon: t({ de: "Jeden Montag", en: "Every Monday" }),
      tue: t({ de: "Jeden Dienstag", en: "Every Tuesday" }),
      wed: t({ de: "Jeden Mittwoch", en: "Every Wednesday" }),
      thu: t({ de: "Jeden Donnerstag", en: "Every Thursday" }),
      fri: t({ de: "Jeden Freitag", en: "Every Friday" }),
      sat: t({ de: "Jeden Samstag", en: "Every Saturday" }),
      sun: t({ de: "Jeden Sonntag", en: "Every Sunday" }),
    },
    rehearsalCount: t({
      de: plural({ one: "{{count}} Probe", other: "{{count}} Proben" }),
      en: plural({ one: "{{count}} rehearsal", other: "{{count}} rehearsals" }),
    }),
  },
} satisfies Dictionary;
