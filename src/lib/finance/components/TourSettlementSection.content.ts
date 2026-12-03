import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import enumsContent from "#lib/enums.content.js";

import financeContent from "../finance.content";

export default {
  key: "TourSettlementSection",
  content: {
    title: commonContent.content.settlement,
    categories: enumsContent.content.ledgerCategory,
    figures: t({ de: "Tour-Ergebnis", en: "Tour result" }),
    expected: t({ de: "Geplant", en: "Planned" }),
    actual: t({ de: "Tatsächlich", en: "Actual" }),
    difference: t({ de: "Differenz", en: "Difference" }),
    caption: t({ de: "Ergebnis je Gig", en: "Result per gig" }),
    gig: t({ de: "Gig", en: "Gig" }),
    income: t({ de: "Einnahmen", en: "Income" }),
    costs: t({ de: "Ausgaben", en: "Costs" }),
    result: t({ de: "Ergebnis", en: "Result" }),
    estimated: t({ de: "geschätzt", en: "estimated" }),
    tourCosts: insert(t({ de: "Tourkosten: {{what}}", en: "Tour cost: {{what}}" })),
    tourIncome: insert(t({ de: "Toureinnahme: {{what}}", en: "Tour income: {{what}}" })),
    total: t({ de: "Tour gesamt", en: "Tour total" }),
    unbooked: t({
      de: plural({
        one: "{{count}} von {{total}} Gigs hat noch keine Buchungen: {{names}}",
        other: "{{count}} von {{total}} Gigs haben noch keine Buchungen: {{names}}",
      }),
      en: plural({
        one: "{{count}} of {{total}} gigs has no entries yet: {{names}}",
        other: "{{count}} of {{total}} gigs have no entries yet: {{names}}",
      }),
    }),
    noGigs: t({
      de: "Noch keine Gigs und keine Buchungen auf dieser Tour.",
      en: "No gigs and no entries on this tour yet.",
    }),
    add: financeContent.content.addEntry,
    addExpense: financeContent.content.addExpense,
    bookedCleared: financeContent.content.bookedCleared,
    editEntry: insert(
      t({ de: "{{category}} vom {{date}} bearbeiten", en: "Edit {{category}} from {{date}}" }),
    ),
  },
} satisfies Dictionary;
