import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import hospitalityContent from "../hospitality.content";

export default {
  key: "HospitalitySection",
  content: {
    title: t({ de: "Essen & Getränke", en: "Food & drinks" }),
    food: t({ de: "Essen", en: "Food" }),
    cateringOnSite: t({ de: "Catering vor Ort", en: "Catering on site" }),
    noCatering: t({ de: "kein Catering", en: "no catering" }),
    buyoutFact: t({ de: "Essensgeld (Buyout)", en: "Meal money (buyout)" }),
    drinks: t({ de: "Getränke", en: "Drinks" }),
    notes: hospitalityContent.content.notes,
    catering: t({ de: "Catering / Essen vor Ort", en: "Catering / food on site" }),
    buyout: t({ de: "Essensgeld / Buyout (€)", en: "Meal money / buyout (€)" }),
    buyoutHint: t({ de: "Geld statt Catering, gesamt", en: "Money instead of catering, in total" }),
    drinksPlaceholder: t({ de: "z. B. frei, 5 Bons p. P.", en: "e.g. free, 5 tokens each" }),
    notesPlaceholder: t({
      de: "Backstage, Allergien, Gästeliste …",
      en: "Backstage, allergies, guest list …",
    }),
  },
} satisfies Dictionary;
