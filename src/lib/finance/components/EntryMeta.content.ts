import type { Dictionary } from "intlayer";

import financeContent from "../finance.content";

const { bandAccount, paidBy, paidByMe, cashWith, states, openReceipt } = financeContent.content;

export default {
  key: "EntryMeta",
  content: { bandAccount, paidBy, paidByMe, cashWith, states, openReceipt },
} satisfies Dictionary;
