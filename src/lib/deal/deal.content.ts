import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../enums.content";

export default {
  key: "deal",
  content: {
    dealType: enumsContent.content.dealType,
    invoiceStatus: enumsContent.content.invoiceStatus,
    invoice: t({ de: "Rechnung", en: "Invoice" }),
    breakEven: {
      from: t({ de: "Ab", en: "From" }),
      tickets: insert(t({ de: "{{count}} Tickets", en: "{{count}} tickets" })),
      versus: t({
        de: "liegt der Prozentanteil über der Garantie.",
        en: "on, the percentage beats the guarantee.",
      }),
      covered: t({
        de: "sind Kosten und Fahrt gedeckt.",
        en: "on, costs and travel are covered.",
      }),
    },
  },
} satisfies Dictionary;
