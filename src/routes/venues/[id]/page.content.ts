import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "VenuePage",
  content: {
    allVenues: t({ de: "Alle Venues", en: "All venues" }),
    deleteVenue: t({ de: "Venue löschen", en: "Delete venue" }),
    deleteConfirm: t({
      de: "Venue löschen? Ihre Kontakte werden mitgelöscht, die Gigs bleiben erhalten.",
      en: "Delete this venue? Its contacts are deleted too, the gigs stay.",
    }),
    gigsHere: t({ de: "Gigs hier", en: "Gigs here" }),
  },
} satisfies Dictionary;
