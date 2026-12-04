import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "RequestDates",
  content: {
    dates: t({ de: "Termine", en: "Dates" }),
    date: t({ de: "Datum", en: "Date" }),
    dateLabel: insert(t({ de: "Termin {{number}}", en: "Date {{number}}" })),
    removeDate: insert(t({ de: "Termin {{number}} entfernen", en: "Remove date {{number}}" })),
    addDate: t({ de: "Weiterer Termin", en: "Another date" }),
    dateColumn: t({ de: "Datum", en: "Date" }),
    venueColumn: t({ de: "Venue (optional)", en: "Venue (optional)" }),
    venueLabel: insert(t({ de: "Venue für Termin {{number}}", en: "Venue for date {{number}}" })),
    hint: {
      requested: t({
        de: "Jeder Termin wird ein eigener Gig mit Status „Angefragt“.",
        en: "Each date becomes its own gig with the status “Requested”.",
      }),
      pending: t({
        de: "Jeder Termin wird ein eigener Gig mit Status „Angebot“.",
        en: "Each date becomes its own gig with the status “Offer”.",
      }),
    },
    supportHint: {
      requested: t({
        de: "Jeder Termin wird ein eigener Gig vom Typ Support mit Status „Angefragt“. Die Venue darf je Termin offen bleiben.",
        en: "Each date becomes its own support gig with the status “Requested”. The venue may stay open for any date.",
      }),
      pending: t({
        de: "Jeder Termin wird ein eigener Gig vom Typ Support mit Status „Angebot“. Die Venue darf je Termin offen bleiben.",
        en: "Each date becomes its own support gig with the status “Offer”. The venue may stay open for any date.",
      }),
    },
    singleSupportHint: t({
      de: "Die Venue darf offen bleiben.",
      en: "The venue may stay open.",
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
