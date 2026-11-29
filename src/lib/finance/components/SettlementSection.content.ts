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
    result: t({ de: "Ergebnis", en: "Result" }),
    versusPlan: insert(
      t({ de: "{{difference}} gegenüber Plan", en: "{{difference}} against the plan" }),
    ),
    caption: t({ de: "Geplant und tatsächlich", en: "Planned and actual" }),
    position: t({ de: "Position", en: "Item" }),
    expected: t({ de: "Geplant", en: "Planned" }),
    actual: t({ de: "Tatsächlich", en: "Actual" }),
    difference: t({ de: "Differenz", en: "Difference" }),
    entries: t({ de: "Buchungen", en: "Entries" }),
    noEntries: t({ de: "Noch keine Buchungen", en: "No entries yet" }),
    planned: insert(t({ de: "Geplant {{amount}}", en: "Planned {{amount}}" })),
    add: t({ de: "Buchung hinzufügen", en: "Add entry" }),
    submitReceipt: financeContent.content.submitReceipt,
    takeOver: t({ de: "Aus Planung übernehmen", en: "Take over from the estimate" }),
    editEntry: insert(
      t({ de: "{{category}} vom {{date}} bearbeiten", en: "Edit {{category}} from {{date}}" }),
    ),
    frozenAt: insert(
      t({ de: "Planung festgehalten am {{date}}", en: "Estimate kept on {{date}}" }),
    ),
    refresh: t({ de: "Planung neu berechnen", en: "Recalculate the estimate" }),
    refreshHint: t({
      de: "Nimmt Deal und Fahrt, wie sie jetzt eingetragen sind.",
      en: "Takes the deal and travel as they are now.",
    }),
  },
} satisfies Dictionary;
