import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "BookingList",
  content: {
    options: t({
      de: plural({ one: "{{count}} Option", other: "{{count}} Optionen" }),
      en: plural({ one: "{{count}} option", other: "{{count}} options" }),
    }),
    running: t({ de: "läuft gerade", en: "on now" }),
    today: t({ de: "heute", en: "today" }),
    inDays: t({
      de: plural({ one: "morgen", other: "in {{count}} Tagen" }),
      en: plural({ one: "tomorrow", other: "in {{count}} days" }),
    }),
    inWeeks: t({
      de: plural({ one: "in {{count}} Woche", other: "in {{count}} Wochen" }),
      en: plural({ one: "in {{count}} week", other: "in {{count}} weeks" }),
    }),
    confirmed: t({
      de: "An diesem Tag ist schon ein Gig bestätigt:",
      en: "A gig is already confirmed on this day:",
    }),
    confirmedShort: t({ de: "Schon bestätigt:", en: "Already confirmed:" }),
    passed: t({ de: "Termin vorbei · ohne Antwort", en: "Date passed · no answer" }),
    empty: t({ de: "Keine offenen Optionen.", en: "No open options." }),
  },
} satisfies Dictionary;
