import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import actContent from "../act.content";

export default {
  key: "ActPicker",
  content: {
    placeholder: t({ de: "Band wählen …", en: "Choose a band …" }),
    search: t({ de: "Band suchen …", en: "Search bands …" }),
    empty: t({ de: "Keine Band gefunden.", en: "No band found." }),
    title: t({ de: "Band wählen", en: "Choose a band" }),
    createLabel: insert(
      t({ de: "„{{query}}“ als neue Band anlegen", en: "Create “{{query}}” as a new band" }),
    ),
    createTitle: t({ de: "Neue Band", en: "New band" }),
    createHint: t({
      de: "Kontakte ergänzt du später auf der Seite der Band.",
      en: "Add contacts later on the band's page.",
    }),
    city: actContent.content.city,
    link: actContent.content.link,
  },
} satisfies Dictionary;
