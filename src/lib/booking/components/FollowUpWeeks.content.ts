import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "FollowUpWeeks",
  content: {
    followUp: t({ de: "Nachfassen in", en: "Follow up in" }),
    weeks: t({
      de: plural({ one: "{{count}} Woche", other: "{{count}} Wochen" }),
      en: plural({ one: "{{count}} week", other: "{{count}} weeks" }),
    }),
  },
} satisfies Dictionary;
