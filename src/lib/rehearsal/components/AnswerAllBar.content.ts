import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "AnswerAllBar",
  content: {
    openCount: t({
      de: plural({
        one: "{{count}} Probe hast du noch nicht beantwortet.",
        other: "{{count}} Proben hast du noch nicht beantwortet.",
      }),
      en: plural({
        one: "You haven't answered {{count}} rehearsal yet.",
        other: "You haven't answered {{count}} rehearsals yet.",
      }),
    }),
    keepsAnswers: t({
      de: "Bereits beantwortete bleiben unverändert.",
      en: "Answers you already gave stay as they are.",
    }),
    yesToAll: t({ de: "Allen zusagen", en: "Yes to all" }),
    noToAll: t({ de: "Allen absagen", en: "No to all" }),
  },
} satisfies Dictionary;
