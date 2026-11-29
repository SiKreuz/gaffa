import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "FinanceSettingsCard",
  content: {
    title: t({ de: "Finanzen", en: "Finances" }),
    description: t({
      de: "Wie der Gewinn eines Gigs oder einer Tour aufgeteilt wird.",
      en: "How the profit of a gig or a tour is split.",
    }),
    bandCutPercent: t({ de: "Bandanteil (%)", en: "Band cut (%)" }),
    bandCutHint: t({
      de: "Bleibt vom Gewinn auf dem Bandkonto, bevor der Rest verteilt wird.",
      en: "Stays in the band account before the rest of the profit is shared.",
    }),
    engineerMinimum: t({ de: "Mindestgage Tontechnik (€)", en: "Sound engineer minimum (€)" }),
    engineerMinimumHint: t({
      de: "Pro gemischtem Gig. Was der Gewinn nicht deckt, zahlt das Bandkonto.",
      en: "Per gig mixed. What the profit does not cover comes from the band account.",
    }),
  },
} satisfies Dictionary;
