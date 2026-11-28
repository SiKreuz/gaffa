import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "HomeAddressField",
  content: {
    homeAddress: t({ de: "Startadresse (Proberaum)", en: "Start address (rehearsal room)" }),
    homeAddressHint: t({
      de: "Von hier aus wird die Route zur Venue berechnet.",
      en: "The route to the venue is calculated from here.",
    }),
  },
} satisfies Dictionary;
