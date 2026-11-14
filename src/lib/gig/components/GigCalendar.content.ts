import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";
import rehearsalContent from "../../rehearsal/rehearsal.content";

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
    weekdays: enumsContent.content.weekday,
    gigCount: t({
      de: plural({ one: "{{count}} Gig", other: "{{count}} Gigs" }),
      en: plural({ one: "{{count}} gig", other: "{{count}} gigs" }),
    }),
    rehearsalCount: rehearsalContent.content.rehearsalCount,
    rehearsal: rehearsalContent.content.rehearsal,
    cancelled: t({ de: "abgesagt", en: "cancelled" }),
    noGigs: t({
      de: "Keine Gigs oder Proben an diesem Tag.",
      en: "No gigs or rehearsals on this day.",
    }),
    timetableKind: enumsContent.content.timetableKind,
  },
} satisfies Dictionary;
