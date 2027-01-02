import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

export default {
  key: "ActsPage",
  content: {
    title: navigationContent.content.acts,
    newAct: t({ de: "Neue Band", en: "New band" }),
    empty: t({
      de: "Noch keine Bands angelegt. Hier stehen die Bands, mit denen ihr spielt oder spielen wollt.",
      en: "No bands yet. This is where the bands you play with, or want to, are kept.",
    }),
  },
} satisfies Dictionary;
