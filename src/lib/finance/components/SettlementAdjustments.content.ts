import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "SettlementAdjustments",
  content: {
    frozenAt: insert(
      t({ de: "Planung festgehalten am {{date}}", en: "Estimate kept on {{date}}" }),
    ),
    refresh: t({ de: "Planung neu berechnen", en: "Recalculate the estimate" }),
    refreshHint: t({
      de: "Nimmt Deal und Fahrt, wie sie jetzt eingetragen sind.",
      en: "Takes the deal and travel as they are now.",
    }),
  },
} satisfies Dictionary;
