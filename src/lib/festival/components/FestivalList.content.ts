import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "FestivalList",
  content: {
    empty: t({
      de: "Noch keine Festivals. Jedes Festival bekommt einen Eintrag pro Jahr.",
      en: "No festivals yet. Each festival gets one entry per year.",
    }),
  },
} satisfies Dictionary;
