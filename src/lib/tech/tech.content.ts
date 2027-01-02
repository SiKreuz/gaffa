import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "tech",
  content: {
    houseEngineer: t({ de: "Haustechniker", en: "House engineer" }),
    available: t({ de: "Verfügbar", en: "Available" }),
    unavailable: t({ de: "Kann nicht", en: "Can't" }),
    noAnswer: t({ de: "Noch keine Antwort", en: "No answer yet" }),
  },
} satisfies Dictionary;
