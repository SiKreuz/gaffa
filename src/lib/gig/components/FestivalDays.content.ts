import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "FestivalDays",
  content: {
    days: t({ de: "Festivaltage", en: "Festival days" }),
    day: t({ de: "Festivaltag", en: "Festival day" }),
    hint: t({
      de: "Jeder Tag wird ein eigener Gig mit Status „Angebot“.",
      en: "Each day becomes its own gig with the status “Offer”.",
    }),
    pickFestival: t({ de: "Erst ein Festival wählen.", en: "Choose a festival first." }),
  },
} satisfies Dictionary;
