import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import financeContent from "../finance.content";

const { bandAccount, paidBy, paidByMe, cashWith, states, openReceipt } = financeContent.content;

export default {
  key: "EntryMeta",
  content: {
    bandAccount,
    paidBy,
    paidByMe,
    cashWith,
    states: {
      ...states,
      received: t({ de: "Eingegangen", en: "Received" }),
      paid: t({ de: "Bezahlt", en: "Paid" }),
    },
    openReceipt,
    locked: t({ de: "Von Finanzen abgehakt", en: "Checked off by finance" }),
  },
} satisfies Dictionary;
