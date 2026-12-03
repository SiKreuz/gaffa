import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import navigationContent from "#lib/navigation.content.js";

import financeContent from "../finance.content";

export default {
  key: "MyFinances",
  content: {
    title: navigationContent.content.finances,
    mine: financeContent.content.myExpenses,
    noEntries: t({
      de: "Noch nichts eingetragen. Hast du etwas für die Band bezahlt? Trag die Ausgabe ein.",
      en: "Nothing added yet. Paid for something for the band? Add the expense.",
    }),
    addExpense: financeContent.content.addExpense,
    addEntry: financeContent.content.addEntry,
    editEntry: t({ de: "Buchung bearbeiten", en: "Edit entry" }),
    close: commonContent.content.close,
    bookedCleared: financeContent.content.bookedCleared,
  },
} satisfies Dictionary;
