import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

import financeContent from "./finance.content";

export default {
  key: "yearCsv",
  content: {
    columns: {
      date: t({ de: "Datum", en: "Date" }),
      scope: t({ de: "Bereich", en: "Scope" }),
      name: t({ de: "Gig oder Tour", en: "Gig or tour" }),
      direction: t({ de: "Art", en: "Type" }),
      category: t({ de: "Kategorie", en: "Category" }),
      note: t({ de: "Notiz", en: "Note" }),
      income: t({ de: "Einnahme", en: "Income" }),
      costs: t({ de: "Ausgabe", en: "Expense" }),
      heldBy: t({ de: "Bezahlt von / Geld bei", en: "Paid by / cash with" }),
      state: t({ de: "Status", en: "State" }),
      estimated: t({ de: "Geschätzt", en: "Estimated" }),
    },
    scopes: financeContent.content.scopes,
    directions: enumsContent.content.ledgerDirection,
    categories: enumsContent.content.ledgerCategory,
    states: financeContent.content.states,
    bandAccount: financeContent.content.bandAccount,
    yes: t({ de: "ja", en: "yes" }),
    no: t({ de: "nein", en: "no" }),
  },
} satisfies Dictionary;
