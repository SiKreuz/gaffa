import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../enums.content";

export default {
  key: "deal",
  content: {
    dealType: enumsContent.content.dealType,
    breakEven: {
      from: t({ de: "Ab", en: "From" }),
      tickets: insert(t({ de: "{{count}} Tickets", en: "{{count}} tickets" })),
      covers: {
        guarantee: t({
          de: "liegt der Prozentanteil über der Garantie.",
          en: "on, the percentage beats the guarantee.",
        }),
        costs: t({
          de: "sind die Kosten gedeckt.",
          en: "on, the costs are covered.",
        }),
        costsAndTravel: t({
          de: "sind Kosten und Fahrt gedeckt.",
          en: "on, costs and travel are covered.",
        }),
        costsAndSupport: t({
          de: "sind Kosten und Support-Gagen gedeckt.",
          en: "on, costs and support fees are covered.",
        }),
        costsTravelAndSupport: t({
          de: "sind Kosten, Fahrt und Support-Gagen gedeckt.",
          en: "on, costs, travel and support fees are covered.",
        }),
      },
    },
  },
} satisfies Dictionary;
