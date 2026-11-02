import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../lib/common.content";
import navigationContent from "../../lib/navigation.content";
import tourContent from "../../lib/tour/tour.content";

export default {
  key: "ToursPage",
  content: {
    tours: navigationContent.content.tours,
    newTour: t({ de: "Neue Tour", en: "New tour" }),
    tourName: tourContent.content.tourName,
    namePlaceholder: t({ de: "z. B. Herbsttour 2026", en: "e.g. Autumn tour 2026" }),
    cancel: commonContent.content.cancel,
    create: t({ de: "Anlegen", en: "Create" }),
    gigCount: plural({
      one: t({ de: "{{count}} Gig", en: "{{count}} gig" }),
      other: t({ de: "{{count}} Gigs", en: "{{count}} gigs" }),
    }),
    noGigs: t({ de: "Noch keine Gigs", en: "No gigs yet" }),
    noTours: t({
      de: "Noch keine Touren. Eine Tour fasst Gigs zusammen, zwischen denen ihr direkt weiterfahrt.",
      en: "No tours yet. A tour groups gigs you drive between directly.",
    }),
  },
} satisfies Dictionary;
