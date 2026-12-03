import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "MyExpensesSummary",
  content: {
    owedBack: t({ de: "Bekommst du noch zurück", en: "Still owed to you" }),
    handIn: t({ de: "Musst du noch abgeben", en: "Still to hand in" }),
    missing: t({
      de: plural({
        one: "Bei {{count}} Buchung fehlt der Beleg.",
        other: "Bei {{count}} Buchungen fehlt der Beleg.",
      }),
      en: plural({
        one: "{{count}} entry has no receipt.",
        other: "{{count}} entries have no receipt.",
      }),
    }),
  },
} satisfies Dictionary;
