import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "RequestDates",
  content: {
    dates: t({ de: "Termine", en: "Dates" }),
    dateLabel: insert(t({ de: "Termin {{number}}", en: "Date {{number}}" })),
    removeDate: insert(t({ de: "Termin {{number}} entfernen", en: "Remove date {{number}}" })),
    addDate: t({ de: "Weiterer Termin", en: "Another date" }),
    hint: t({
      de: "Jeder Termin wird ein eigener Gig mit Status „Angefragt“.",
      en: "Each date becomes its own gig with the status “Requested”.",
    }),
    supportHint: t({
      de: "Jeder Termin wird ein eigener Gig vom Typ Support mit Status „Angefragt“.",
      en: "Each date becomes its own support gig with the status “Requested”.",
    }),
    otherOptions: t({
      de: plural({
        one: "schon {{count}} Option an diesem Tag",
        other: "schon {{count}} Optionen an diesem Tag",
      }),
      en: plural({
        one: "already {{count}} option on this day",
        other: "already {{count}} options on this day",
      }),
    }),
    confirmedOnDate: insert(t({ de: "bestätigt: {{title}}", en: "confirmed: {{title}}" })),
  },
} satisfies Dictionary;
