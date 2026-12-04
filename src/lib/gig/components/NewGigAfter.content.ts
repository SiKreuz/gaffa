import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "NewGigAfter",
  content: {
    title: {
      requested: t({ de: "Nachfassen", en: "Follow-up" }),
      pending: t({ de: "Entscheidung der Band", en: "The band's decision" }),
      confirmed: t({ de: "Sonst noch was?", en: "Anything else?" }),
    },
    answerBy: t({ de: "Band antwortet bis", en: "Band answers by" }),
    answerDaysHint: t({
      de: plural({
        one: "In einem Tag. Höchstens bis zum ersten Termin.",
        other: "In {{count}} Tagen. Höchstens bis zum ersten Termin.",
      }),
      en: plural({
        one: "In one day. No later than the first date.",
        other: "In {{count}} days. No later than the first date.",
      }),
    }),
    optional: t({ de: "Optional.", en: "Optional." }),
    note: t({ de: "Notiz", en: "Note" }),
  },
} satisfies Dictionary;
