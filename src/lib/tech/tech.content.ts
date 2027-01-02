import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "tech",
  content: {
    houseEngineer: t({ de: "Haustechniker", en: "House engineer" }),
    available: t({ de: "Verfügbar", en: "Available" }),
    unavailable: t({ de: "Kann nicht", en: "Can't" }),
    confirmWithoutEngineer: t({
      de: "Für die Tontechnik ist noch niemand eingetragen. Bestätigen geht trotzdem.",
      en: "Nobody is down for the sound yet. You can confirm anyway.",
    }),
    noAnswer: t({ de: "Noch keine Antwort", en: "No answer yet" }),
  },
} satisfies Dictionary;
