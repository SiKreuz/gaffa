import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import financeContent from "../finance.content";

export default {
  key: "FinanceViews",
  content: {
    views: t({ de: "Ansicht", en: "View" }),
    todo: financeContent.content.todo,
    mine: financeContent.content.myExpenses,
    mineShort: t({ de: "Ausgaben", en: "Expenses" }),
    shares: t({ de: "Meine Anteile", en: "My shares" }),
    sharesShort: t({ de: "Anteile", en: "Shares" }),
    settlements: t({ de: "Jahr", en: "Year" }),
  },
} satisfies Dictionary;
