import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "FinanceTaskRow",
  content: {
    settleGig: t({ de: "Gig abrechnen", en: "Settle the gig" }),
    settleTour: insert(t({ de: "Tour {{name}} abrechnen", en: "Settle the tour {{name}}" })),
    todo: t({
      de: plural({
        one: "Offene Belege: {{count}} Eintrag zu erledigen",
        other: "Offene Belege: {{count}} Einträge zu erledigen",
      }),
      en: plural({
        one: "Open receipts: {{count}} item to do",
        other: "Open receipts: {{count}} items to do",
      }),
    }),
  },
} satisfies Dictionary;
