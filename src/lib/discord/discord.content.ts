import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../enums.content";
import hospitalityContent from "../hospitality/hospitality.content";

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
    soundEngineers: t({ de: "Tontechnik", en: "Sound" }),
    whoIsIn: t({ de: "Dabei?", en: "Who's in?" }),
    request: {
      lead: t({ de: "Neue Anfrage", en: "New request" }),
      question: insert(t({ de: "{{title}} – könnt ihr?", en: "{{title}} – can you make it?" })),
      answerBy: t({ de: "Band antwortet bis", en: "Band answers by" }),
      answer: t({ de: "In Gaffa antworten →", en: "Answer in Gaffa →" }),
    },
    answerReminder: {
      lead: insert(t({ de: "Noch offen bis {{date}}:", en: "Still open until {{date}}:" })),
      footer: t({ de: "Antwort-Erinnerung", en: "Answer reminder" }),
    },
    statusNotice: {
      lead: {
        confirmed: t({ de: "Zugesagt", en: "Confirmed" }),
        declined: t({ de: "Abgelehnt", en: "Declined" }),
        cancelled: t({ de: "Abgesagt", en: "Cancelled" }),
      },
      confirmed: insert(t({ de: "{{title}} – wir spielen!", en: "{{title}} – we're playing!" })),
      declined: insert(
        t({ de: "{{title}} – wir spielen nicht.", en: "{{title}} – we're not playing." }),
      ),
      cancelled: insert(
        t({
          de: "{{title}} – der Gig fällt aus, {{date}} ist wieder frei.",
          en: "{{title}} – the gig is off, {{date}} is free again.",
        }),
      ),
      by: insert(t({ de: "{{status}} von {{name}}", en: "{{status}} by {{name}}" })),
      open: t({ de: "Zum Gig in Gaffa →", en: "Open the gig in Gaffa →" }),
    },
    gigStatus: enumsContent.content.gigStatus,
    timetableKind: enumsContent.content.timetableKind,
    lodgingType: enumsContent.content.lodgingType,
    numbered: hospitalityContent.content.numbered,
  },
} satisfies Dictionary;
