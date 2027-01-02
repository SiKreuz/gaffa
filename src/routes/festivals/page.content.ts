import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

export default {
  key: "FestivalsPage",
  content: {
    title: navigationContent.content.festivals,
    subtitle: t({
      de: "Ein Eintrag pro Festival und Jahr.",
      en: "One entry per festival and year.",
    }),
    newFestival: t({ de: "Neues Festival", en: "New festival" }),
  },
} satisfies Dictionary;
