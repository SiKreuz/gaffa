import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import venueContent from "../venue.content";

export default {
  key: "VenuePicker",
  content: {
    placeholder: t({ de: "Venue wählen …", en: "Choose a venue …" }),
    search: t({ de: "Venue suchen …", en: "Search venues …" }),
    empty: t({ de: "Keine Venue gefunden.", en: "No venue found." }),
    title: t({ de: "Venue wählen", en: "Choose a venue" }),
    createLabel: insert(
      t({ de: "„{{query}}“ als neue Venue anlegen", en: "Create “{{query}}” as a new venue" }),
    ),
    createTitle: t({ de: "Neue Venue", en: "New venue" }),
    createHint: t({
      de: "Adresse und Kontakte ergänzt du später auf der Seite der Venue.",
      en: "Add the address and contacts later on the venue's page.",
    }),
    city: venueContent.content.city,
  },
} satisfies Dictionary;
