import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "RequestTargetSwitch",
  content: {
    to: t({ de: "Anfrage an", en: "Request to" }),
    target: {
      venue: t({ de: "Venue", en: "Venue" }),
      act: t({ de: "Band (Support)", en: "Band (support)" }),
      festival: t({ de: "Festival", en: "Festival" }),
    },
  },
} satisfies Dictionary;
