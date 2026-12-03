import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

import financeContent from "./finance.content";

export default {
  key: "receiptZip",
  content: {
    overview: t({ de: "uebersicht.csv", en: "overview.csv" }),
    columns: {
      date: t({ de: "Datum", en: "Date" }),
      name: t({ de: "Gig, Tour oder Band", en: "Gig, tour or band" }),
      category: t({ de: "Kategorie", en: "Category" }),
      note: t({ de: "Notiz", en: "Note" }),
      person: t({ de: "Person", en: "Person" }),
      income: t({ de: "Einnahme", en: "Income" }),
      costs: t({ de: "Ausgabe", en: "Expense" }),
      paid: t({ de: "Bezahlt", en: "Paid" }),
      filed: financeContent.content.checks.filed,
      booked: financeContent.content.checks.booked,
      settled: financeContent.content.checks.settled,
      receipt: t({ de: "Beleg", en: "Receipt" }),
    },
    categories: enumsContent.content.ledgerCategory,
    bandAccount: financeContent.content.bandAccount,
    band: t({ de: "Band", en: "Band" }),
    gig: t({ de: "Gig", en: "Gig" }),
    tour: t({ de: "Tour", en: "Tour" }),
    tourGeneral: t({ de: "Tour allgemein", en: "Tour in general" }),
    ways: {
      outOfPocket: t({ de: "Selbst bezahlt", en: "Out of pocket" }),
      cash: t({ de: "Bar eingenommen", en: "Cash held" }),
    },
    yes: t({ de: "ja", en: "yes" }),
    no: t({ de: "nein", en: "no" }),
    notNeeded: t({ de: "entfällt", en: "n/a" }),
    missing: t({ de: "Beleg fehlt", en: "Receipt missing" }),
  },
} satisfies Dictionary;
