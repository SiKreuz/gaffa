import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "SettlementAdjustments",
  content: {
    frozenAt: insert(
      t({ de: "Planung festgehalten am {{date}}", en: "Estimate kept on {{date}}" }),
    ),
    followsGig: t({
      de: "Änderungen am Gig selbst rechnet sie automatisch nach",
      en: "Changes to the gig itself update it automatically",
    }),
  },
} satisfies Dictionary;
