import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import navigationContent from "#lib/navigation.content.js";

import financeContent from "../finance.content";

export default {
  key: "MyFinances",
  content: {
    title: navigationContent.content.finances,
    mine: financeContent.content.myEntries,
    noEntries: t({
      de: "Noch nichts eingereicht. Hast du etwas für die Band bezahlt? Reich den Beleg ein.",
      en: "Nothing submitted yet. Paid for something for the band? Submit the receipt.",
    }),
    submitReceipt: financeContent.content.submitReceipt,
    addEntry: financeContent.content.addEntry,
    editEntry: t({ de: "Buchung bearbeiten", en: "Edit entry" }),
    close: commonContent.content.close,
  },
} satisfies Dictionary;
