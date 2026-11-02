import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../enums.content";

export default {
  key: "discord",
  content: {
    today: t({ de: "Heute", en: "Today" }),
    tomorrow: t({ de: "Morgen", en: "Tomorrow" }),
    inAWeek: t({ de: "In einer Woche", en: "In one week" }),
    inDays: insert(t({ de: "In {{count}} Tagen", en: "In {{count}} days" })),
    test: t({ de: "🧪 Test", en: "🧪 Test" }),
    date: t({ de: "Datum", en: "Date" }),
    venue: t({ de: "Venue", en: "Venue" }),
    map: t({ de: "Karte", en: "Map" }),
    timetable: t({ de: "Ablauf", en: "Schedule" }),
    drive: t({ de: "Fahrt", en: "Drive" }),
    accommodation: t({ de: "Übernachtung", en: "Accommodation" }),
    catering: t({ de: "Catering", en: "Catering" }),
    cateringIncluded: t({ de: "ja", en: "yes" }),
    whoIsIn: t({ de: "Dabei?", en: "Who's in?" }),
    gigStatus: enumsContent.content.gigStatus,
    timetableKind: enumsContent.content.timetableKind,
    accommodationType: enumsContent.content.accommodationType,
  },
} satisfies Dictionary;
