import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import dealContent from "../deal.content";

export default {
  key: "DealTerms",
  content: {
    dealType: t({ de: "Deal-Art", en: "Deal type" }),
    dealTypes: dealContent.content.dealType,
    feeLabel: dealContent.content.feeLabel,
    askedFee: t({ de: "Gage, angefragt (€)", en: "Fee asked (€)" }),
    doorPercent: dealContent.content.doorPercent,
    rent: dealContent.content.rent,
    noAmount: t({ de: "Kein Betrag nötig.", en: "No amount needed." }),
    later: t({
      de: "Ticketpreise, Kosten und Vorverkauf trägst du danach im Deal ein.",
      en: "Ticket prices, costs and presale go into the deal afterwards.",
    }),
  },
} satisfies Dictionary;
