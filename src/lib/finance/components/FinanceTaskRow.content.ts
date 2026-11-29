import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "FinanceTaskRow",
  content: {
    settleGig: t({ de: "Gig abrechnen", en: "Settle the gig" }),
    settleTour: insert(t({ de: "Tour {{name}} abrechnen", en: "Settle the tour {{name}}" })),
    payouts: t({
      de: plural({
        one: "Offene Auszahlungen für {{count}} Person",
        other: "Offene Auszahlungen für {{count}} Personen",
      }),
      en: plural({
        one: "Open payouts for {{count}} person",
        other: "Open payouts for {{count}} people",
      }),
    }),
  },
} satisfies Dictionary;
