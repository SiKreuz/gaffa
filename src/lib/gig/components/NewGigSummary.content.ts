import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

export default {
  key: "NewGigSummary",
  content: {
    title: t({ de: "Wird angelegt", en: "To be created" }),
    type: enumsContent.content.gigType,
    typeLabel: t({ de: "Typ", en: "Type" }),
    datesLabel: t({ de: "Termine", en: "Dates" }),
    dates: t({
      de: plural({ one: "{{count}} Termin", other: "{{count}} Termine" }),
      en: plural({ one: "{{count}} date", other: "{{count}} dates" }),
    }),
    dayOpen: t({ de: "Tag offen", en: "Day open" }),
    noDate: t({ de: "Noch keiner", en: "None yet" }),
    after: t({ de: "Danach", en: "Then" }),
    next: {
      requested: {
        booking: t({
          de: "Steht unter Booking bei den offenen Optionen.",
          en: "Shows on Booking among the open options.",
        }),
        followUp: t({
          de: "Ist das Nachfassen fällig, wird es eine Aufgabe.",
          en: "A due follow-up becomes a task.",
        }),
        quiet: t({
          de: "Kein Discord-Post, nicht im iCal-Feed.",
          en: "No Discord post, not in the iCal feed.",
        }),
      },
      pending: {
        app: t({
          de: "Die Band sagt auf der Gig-Seite zu oder ab.",
          en: "The band answers on the gig page.",
        }),
      },
      confirmed: {
        discord: t({ de: "Discord meldet den neuen Gig.", en: "Discord announces the new gig." }),
        calendar: t({
          de: "Steht im Kalender und im iCal-Feed.",
          en: "Shows in the calendar and the iCal feed.",
        }),
      },
      route: t({
        de: "Die Route wird im Hintergrund berechnet.",
        en: "The route is calculated in the background.",
      }),
    },
    discordAsks: t({
      de: "Discord fragt die Band nach dem Anlegen.",
      en: "Discord asks the band once the gig is created.",
    }),
    discordReminds: t({
      de: plural({
        one: "Discord fragt die Band und erinnert einen Tag vor der Frist an offene Antworten.",
        other:
          "Discord fragt die Band und erinnert {{count}} Tage vor der Frist an offene Antworten.",
      }),
      en: plural({
        one: "Discord asks the band and reminds open answers one day before the deadline.",
        other: "Discord asks the band and reminds open answers {{count}} days before the deadline.",
      }),
    }),
  },
} satisfies Dictionary;
