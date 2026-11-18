import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

export default {
  key: "CrewGigList",
  content: {
    heading: navigationContent.content.gigs,
    intro: t({
      de: "Hier siehst du die Gigs, bei denen du die Tontechnik machst.",
      en: "These are the gigs where you run the sound.",
    }),
    upcoming: t({ de: "Kommende Gigs", en: "Upcoming gigs" }),
    past: t({ de: "Vergangen", en: "Past" }),
    noUpcoming: t({ de: "Keine kommenden Gigs.", en: "No upcoming gigs." }),
    emptyTitle: t({ de: "Noch keine Gigs für dich", en: "No gigs for you yet" }),
    emptyText: t({
      de: "Sobald die Band dich bei einem Gig für die Tontechnik einträgt, steht er hier.",
      en: "As soon as the band puts you down as sound engineer for a gig, it shows up here.",
    }),
  },
} satisfies Dictionary;
