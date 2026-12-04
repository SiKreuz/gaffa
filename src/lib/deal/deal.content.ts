import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../enums.content";
import type { FeeLabel } from "./deal";

export default {
  key: "deal",
  content: {
    dealType: enumsContent.content.dealType,
    feeLabel: {
      fee: t({ de: "Gage (€)", en: "Fee (€)" }),
      guarantee: t({ de: "Garantie (€)", en: "Guarantee (€)" }),
      hat: t({ de: "Erwartet im Hut (€)", en: "Expected in the hat (€)" }),
    } satisfies Record<FeeLabel, unknown>,
    doorPercent: t({ de: "Anteil Tür (%)", en: "Door share (%)" }),
    rent: t({ de: "Miete (€)", en: "Rent (€)" }),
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
