import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "FestivalPage",
  content: {
    allFestivals: t({ de: "Alle Festivals", en: "All festivals" }),
    deleteFestival: t({ de: "Festival löschen", en: "Delete festival" }),
    deleteConfirm: t({
      de: "Festival löschen? Gigs und Kontakte bleiben erhalten.",
      en: "Delete this festival? Gigs and contacts stay.",
    }),
    gigs: t({ de: "Gigs & Anfragen", en: "Gigs & requests" }),
  },
} satisfies Dictionary;
