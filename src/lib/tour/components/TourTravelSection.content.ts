import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "TourTravelSection",
  content: {
    title: t({ de: "Fahrt", en: "Travel" }),
    appliesToAllGigs: t({
      de: "Gilt für alle Gigs der Tour, außer sie haben eigene Werte.",
      en: "Applies to every gig on the tour unless it has its own values.",
    }),
    noCars: t({ de: "Noch keine Autos für die Tour.", en: "No cars for the tour yet." }),
  },
} satisfies Dictionary;
