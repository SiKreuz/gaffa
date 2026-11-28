import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "VenuePage",
  content: {
    allVenues: t({ de: "Alle Venues", en: "All venues" }),
    deleteVenue: t({ de: "Venue löschen", en: "Delete venue" }),
    deleteConfirm: t({
      de: "Venue löschen? Ihre Kontakte bleiben unter Kontakte, die Gigs bleiben erhalten.",
      en: "Delete this venue? Its contacts stay under Contacts, the gigs stay.",
    }),
    gigsHere: t({ de: "Gigs hier", en: "Gigs here" }),
  },
} satisfies Dictionary;
