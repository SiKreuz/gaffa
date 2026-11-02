import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../../lib/common.content";
import tourContent from "../../../lib/tour/tour.content";

export default {
  key: "TourPage",
  content: {
    allTours: t({ de: "Alle Touren", en: "All tours" }),
    tourName: tourContent.content.tourName,
    confirmDelete: t({
      de: "Tour löschen? Die Gigs bleiben erhalten.",
      en: "Delete the tour? Its gigs stay.",
    }),
    deleteTour: t({ de: "Tour löschen", en: "Delete tour" }),
    edit: commonContent.content.edit,
    costIncomplete: t({ de: "Fahrtkosten unvollständig", en: "Travel cost incomplete" }),
    roundTrip: insert(
      t({
        de: "{{km}} km Rundreise inkl. Heimfahrt",
        en: "{{km}} km round trip including the drive home",
      }),
    ),
    routeAll: t({ de: "Alle Routen berechnen", en: "Calculate all routes" }),
    ownTravel: t({ de: "eigene Fahrt", en: "own travel" }),
    from: insert(t({ de: "von {{origin}}", en: "from {{origin}}" })),
    home: t({ de: "zu Hause", en: "home" }),
    distanceMissing: t({ de: "Strecke fehlt", en: "distance missing" }),
    returnMissing: t({ de: "Heimfahrt fehlt", en: "drive home missing" }),
    kmHome: insert(t({ de: "{{km}} km heim", en: "{{km}} km home" })),
    noGigs: t({
      de: "Noch keine Gigs auf dieser Tour. Ordne Gigs über „Bearbeiten“ auf der Gig-Seite der Tour zu.",
      en: "No gigs on this tour yet. Assign gigs to the tour with “Edit” on the gig page.",
    }),
  },
} satisfies Dictionary;
