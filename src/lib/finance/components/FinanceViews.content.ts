import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import financeContent from "../finance.content";

export default {
  key: "FinanceViews",
  content: {
    views: t({ de: "Ansicht", en: "View" }),
    mine: financeContent.content.myEntries,
    everyone: financeContent.content.allEntries,
    payouts: financeContent.content.payouts,
  },
} satisfies Dictionary;
