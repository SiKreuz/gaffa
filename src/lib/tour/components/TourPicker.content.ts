import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "TourPicker",
  content: {
    placeholder: t({ de: "Keine Tour", en: "No tour" }),
    search: t({ de: "Tour suchen …", en: "Search tours …" }),
    empty: t({ de: "Keine Tour gefunden.", en: "No tour found." }),
    title: t({ de: "Tour wählen", en: "Choose a tour" }),
    createLabel: insert(
      t({ de: "„{{query}}“ als neue Tour anlegen", en: "Create “{{query}}” as a new tour" }),
    ),
    createTitle: t({ de: "Neue Tour", en: "New tour" }),
  },
} satisfies Dictionary;
