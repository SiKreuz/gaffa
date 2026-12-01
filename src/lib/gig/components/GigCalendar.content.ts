import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";
import rehearsalContent from "../../rehearsal/rehearsal.content";

export default {
  key: "GigCalendar",
  content: {
    today: t({ de: "Heute", en: "Today" }),
    previousMonth: t({ de: "Vorheriger Monat", en: "Previous month" }),
    nextMonth: t({ de: "Nächster Monat", en: "Next month" }),
    weekdays: enumsContent.content.weekday,
    gigCount: t({
      de: plural({ one: "{{count}} Gig", other: "{{count}} Gigs" }),
      en: plural({ one: "{{count}} gig", other: "{{count}} gigs" }),
    }),
    rehearsalCount: rehearsalContent.content.rehearsalCount,
    rehearsal: rehearsalContent.content.rehearsal,
    cancelled: t({ de: "abgesagt", en: "cancelled" }),
    requested: t({ de: "angefragt", en: "requested" }),
    noGigs: t({
      de: "Keine Gigs oder Proben an diesem Tag.",
      en: "No gigs or rehearsals on this day.",
    }),
    more: insert(t({ de: "+{{count}} weitere", en: "+{{count}} more" })),
    less: t({ de: "Weniger", en: "Less" }),
    timetableKind: enumsContent.content.timetableKind,
  },
} satisfies Dictionary;
