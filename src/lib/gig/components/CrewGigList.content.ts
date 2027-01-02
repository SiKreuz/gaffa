import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

export default {
  key: "CrewGigList",
  content: {
    heading: navigationContent.content.gigs,
    intro: t({
      de: "Hier siehst du offene Gigs und die, bei denen du die Tontechnik machst.",
      en: "These are the open gigs and the ones where you run the sound.",
    }),
    offers: t({ de: "Offen", en: "Open" }),
    offersHint: t({
      de: "Für diese Gigs sucht die Band noch jemanden für die Tontechnik. Kannst du?",
      en: "The band still needs a sound engineer for these gigs. Can you do them?",
    }),
    unneeded: t({ de: "Diesmal nicht gebraucht", en: "Not needed this time" }),
    upcoming: t({ de: "Kommende Gigs", en: "Upcoming gigs" }),
    past: t({ de: "Vergangen", en: "Past" }),
    noUpcoming: t({ de: "Keine kommenden Gigs.", en: "No upcoming gigs." }),
    emptyTitle: t({ de: "Noch keine Gigs für dich", en: "No gigs for you yet" }),
    emptyText: t({
      de: "Sobald die Band jemanden für die Tontechnik sucht oder dich einträgt, steht der Gig hier.",
      en: "As soon as the band needs a sound engineer or puts you down for a gig, it shows up here.",
    }),
  },
} satisfies Dictionary;
