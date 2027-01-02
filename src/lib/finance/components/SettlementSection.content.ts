import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import enumsContent from "#lib/enums.content.js";

import financeContent from "../finance.content";

export default {
  key: "SettlementSection",
  content: {
    title: commonContent.content.settlement,
    categories: enumsContent.content.ledgerCategory,
    result: financeContent.content.result,
    versusPlan: financeContent.content.versusPlan,
    entries: t({ de: "Buchungen", en: "Entries" }),
    noEntries: financeContent.content.noEntries,
    planned: financeContent.content.planned,
    bookedCleared: financeContent.content.bookedCleared,
    editEntry: insert(
      t({ de: "{{category}} vom {{date}} bearbeiten", en: "Edit {{category}} from {{date}}" }),
    ),
  },
} satisfies Dictionary;
