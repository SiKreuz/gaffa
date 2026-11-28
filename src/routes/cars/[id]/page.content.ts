import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import gigContent from "#lib/gig/gig.content.js";

export default {
  key: "CarPage",
  content: {
    allCars: t({ de: "Alle Autos", en: "All cars" }),
    deleteCar: t({ de: "Auto löschen", en: "Delete car" }),
    deleteConfirm: t({
      de: "Auto löschen? Es fährt dann bei keinem Gig und keiner Tour mehr mit, und seine Sitzplätze werden frei.",
      en: "Delete this car? It no longer drives to any gig or tour, and its seats are freed.",
    }),
    tours: insert(t({ de: "Touren · {{count}}", en: "Tours · {{count}}" })),
    noTours: t({ de: "Bei keiner Tour dabei.", en: "Not on any tour." }),
    gigs: insert(t({ de: "Gigs · {{count}}", en: "Gigs · {{count}}" })),
    noGigs: t({
      de: "Bei keinem einzelnen Gig dabei. Gigs auf einer Tour fahren mit den Autos der Tour.",
      en: "Not on any single gig. Gigs on a tour drive with the tour's cars.",
    }),
    venueOpen: gigContent.content.venueOpen,
  },
} satisfies Dictionary;
