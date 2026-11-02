import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";

export default {
  key: "GigCalendar",
  content: {
    today: t({ de: "Heute", en: "Today" }),
    previousMonth: t({ de: "Vorheriger Monat", en: "Previous month" }),
    nextMonth: t({ de: "Nächster Monat", en: "Next month" }),
    subscribe: t({ de: "Abonnieren", en: "Subscribe" }),
    subscribeOwn: t({
      de: "Im eigenen Kalender abonnieren",
      en: "Subscribe in your own calendar",
    }),
    weekdays: {
      mon: t({ de: "Mo", en: "Mon" }),
      tue: t({ de: "Di", en: "Tue" }),
      wed: t({ de: "Mi", en: "Wed" }),
      thu: t({ de: "Do", en: "Thu" }),
      fri: t({ de: "Fr", en: "Fri" }),
      sat: t({ de: "Sa", en: "Sat" }),
      sun: t({ de: "So", en: "Sun" }),
    },
    gigCount: t({
      de: plural({ one: "{{count}} Gig", other: "{{count}} Gigs" }),
      en: plural({ one: "{{count}} gig", other: "{{count}} gigs" }),
    }),
    noGigs: t({ de: "Keine Gigs an diesem Tag.", en: "No gigs on this day." }),
    timetableKind: enumsContent.content.timetableKind,
  },
} satisfies Dictionary;
