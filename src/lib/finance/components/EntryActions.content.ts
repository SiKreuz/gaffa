import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

import financeContent from "../finance.content";

export default {
  key: "EntryActions",
  content: {
    add: financeContent.content.addEntry,
    addExpense: financeContent.content.addExpense,
    takeOver: t({ de: "Aus Planung übernehmen", en: "Take over from the estimate" }),
    categories: enumsContent.content.ledgerCategory,
  },
} satisfies Dictionary;
