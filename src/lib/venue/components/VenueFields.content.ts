import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import venueContent from "../venue.content";

export default {
  key: "VenueFields",
  content: {
    name: commonContent.content.name,
    address: t({ de: "Straße & Hausnummer", en: "Street & number" }),
    postalCode: t({ de: "PLZ", en: "Postcode" }),
    city: venueContent.content.city,
    capacity: t({ de: "Kapazität", en: "Capacity" }),
    stage: t({ de: "Bühne", en: "Stage" }),
    stagePlaceholder: t({ de: "z. B. 6 × 4 m, 60 cm hoch", en: "e.g. 6 × 4 m, 60 cm high" }),
    website: commonContent.content.website,
    loadIn: t({ de: "Ladezone / Parken", en: "Load-in / parking" }),
    notes: commonContent.content.notes,
  },
} satisfies Dictionary;
