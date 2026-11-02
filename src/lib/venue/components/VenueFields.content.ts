import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "VenueFields",
  content: {
    name: t({ de: "Name", en: "Name" }),
    address: t({ de: "Straße & Hausnummer", en: "Street & number" }),
    city: t({ de: "PLZ & Ort", en: "Postcode & city" }),
    capacity: t({ de: "Kapazität", en: "Capacity" }),
    stage: t({ de: "Bühne", en: "Stage" }),
    stagePlaceholder: t({ de: "z. B. 6 × 4 m, 60 cm hoch", en: "e.g. 6 × 4 m, 60 cm high" }),
    website: t({ de: "Website", en: "Website" }),
    loadIn: t({ de: "Ladezone / Parken", en: "Load-in / parking" }),
    notes: t({ de: "Notizen", en: "Notes" }),
  },
} satisfies Dictionary;
