import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import financeContent from "../finance.content";

export default {
  key: "OwnEntriesSection",
  content: {
    title: t({ de: "Meine Belege", en: "My receipts" }),
    noEntries: t({ de: "Noch keine Belege eingereicht", en: "No receipts submitted yet" }),
    submitReceipt: financeContent.content.submitReceipt,
  },
} satisfies Dictionary;
