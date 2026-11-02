import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

export default {
  key: "TourTravelSection",
  content: {
    title: commonContent.content.travel,
    appliesToAllGigs: t({
      de: "Gilt für alle Gigs der Tour, außer sie haben eigene Werte.",
      en: "Applies to every gig on the tour unless it has its own values.",
    }),
    noCars: t({ de: "Noch keine Autos für die Tour.", en: "No cars for the tour yet." }),
  },
} satisfies Dictionary;
