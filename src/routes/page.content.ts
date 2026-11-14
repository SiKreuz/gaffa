import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import navigationContent from "#lib/navigation.content.js";

import enumsContent from "../lib/enums.content";
import gigContent from "../lib/gig/gig.content";

export default {
  key: "GigsPage",
  content: {
    title: t({ de: "Gigs · GigOrga", en: "Gigs · GigOrga" }),
    heading: navigationContent.content.gigs,
    upcomingCount: t({
      de: plural({ one: "{{count}} kommender Gig", other: "{{count}} kommende Gigs" }),
      en: plural({ one: "{{count}} upcoming gig", other: "{{count}} upcoming gigs" }),
    }),
    playedCount: insert(t({ de: "{{count}} gespielt", en: "{{count}} played" })),
    newGig: t({ de: "Neuer Gig", en: "New gig" }),
    stops: t({
      de: plural({ one: "{{count}} Stop", other: "{{count}} Stops" }),
      en: plural({ one: "{{count}} stop", other: "{{count}} stops" }),
    }),
    totalKm: insert(t({ de: "{{km}} km gesamt", en: "{{km}} km total" })),
    emptyTitle: t({ de: "Noch keine Gigs", en: "No gigs yet" }),
    emptyCalendar: t({
      de: "Sobald ihr einen Gig anlegt, erscheint er hier an seinem Datum.",
      en: "Once you create a gig, it shows up here on its date.",
    }),
    emptyList: t({
      de: "Leg den ersten Gig an – Venue, Zeiten und Deal kannst du danach ergänzen.",
      en: "Create the first gig – you can add the venue, times and deal afterwards.",
    }),
    upcoming: t({ de: "Kommende Gigs", en: "Upcoming gigs" }),
    date: t({ de: "Datum", en: "Date" }),
    gig: t({ de: "Gig", en: "Gig" }),
    status: commonContent.content.status,
    timetableKind: enumsContent.content.timetableKind,
    distance: gigContent.content.distance,
    net: gigContent.content.net,
    tasks: gigContent.content.tasks,
    noUpcoming: t({ de: "Keine kommenden Gigs.", en: "No upcoming gigs." }),
    noUpcomingWithStatus: t({
      de: "Keine kommenden Gigs mit diesem Status.",
      en: "No upcoming gigs with this status.",
    }),
    past: t({ de: "Vergangen", en: "Past" }),
    declinedHidden: t({
      de: plural({
        one: "{{count}} abgelehnter Gig ausgeblendet",
        other: "{{count}} abgelehnte Gigs ausgeblendet",
      }),
      en: plural({ one: "{{count}} declined gig hidden", other: "{{count}} declined gigs hidden" }),
    }),
    showDeclined: t({ de: "Anzeigen", en: "Show" }),
    showPast: t({
      de: plural({
        one: "{{count}} vergangenen Gig anzeigen",
        other: "{{count}} vergangene Gigs anzeigen",
      }),
      en: plural({ one: "Show {{count}} past gig", other: "Show {{count}} past gigs" }),
    }),
  },
} satisfies Dictionary;
