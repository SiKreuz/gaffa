import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "UninvoicedShares",
  content: {
    title: t({
      de: "Abgerechnet, noch nicht in Rechnung gestellt",
      en: "Settled, not invoiced yet",
    }),
  },
} satisfies Dictionary;
