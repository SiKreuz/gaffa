import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "finance",
  content: {
    bandAccount: t({ de: "Bandkonto", en: "Band account" }),
    paidBy: insert(t({ de: "{{name}} · Selbst bezahlt", en: "{{name}} · paid themselves" })),
    paidByMe: t({ de: "Selbst bezahlt", en: "Paid myself" }),
    cashWith: insert(t({ de: "Bar bei {{name}}", en: "Cash with {{name}}" })),
    states: {
      open: t({ de: "Offen", en: "Open" }),
      paidBack: t({ de: "Erstattet", en: "Paid back" }),
      handedIn: t({ de: "Abgegeben", en: "Handed in" }),
      received: t({ de: "Eingegangen", en: "Received" }),
      paid: t({ de: "Bezahlt", en: "Paid" }),
    },
    openReceipt: insert(t({ de: "Beleg {{name}} öffnen", en: "Open receipt {{name}}" })),
    addExpense: t({ de: "Ausgabe eintragen", en: "Add an expense" }),
    addEntry: t({ de: "Buchung hinzufügen", en: "Add entry" }),
    myExpenses: t({ de: "Meine Ausgaben", en: "My expenses" }),
    todo: t({ de: "Offene Belege", en: "Open receipts" }),
    checks: {
      filed: t({ de: "Abgelegt", en: "Filed" }),
      booked: t({ de: "In EÜR", en: "In the books" }),
      settled: t({ de: "Ausgeglichen", en: "Settled" }),
    },
    settledLabels: {
      refund: t({ de: "erstattet", en: "paid back" }),
      payin: t({ de: "eingezahlt", en: "paid in" }),
      received: t({ de: "eingegangen", en: "received" }),
      paid: t({ de: "bezahlt", en: "paid" }),
    },
    bookedCleared: t({
      de: "Gespeichert. Betrag, Datum, Kategorie oder Richtung haben sich geändert, darum ist der Haken „In EÜR“ entfernt.",
      en: "Saved. The amount, date, category or direction changed, so the “In the books” check was removed.",
    }),
    result: t({ de: "Ergebnis", en: "Result" }),
    expected: t({ de: "Geplant", en: "Planned" }),
    actual: t({ de: "Tatsächlich", en: "Actual" }),
    difference: t({ de: "Differenz", en: "Difference" }),
    versusPlan: insert(
      t({ de: "{{difference}} gegenüber Plan", en: "{{difference}} against the plan" }),
    ),
    noEntries: t({ de: "Noch keine Buchungen", en: "No entries yet" }),
    planned: insert(t({ de: "Geplant {{amount}}", en: "Planned {{amount}}" })),
    settle: t({ de: "Abrechnen", en: "Settle" }),
    bandCut: t({ de: "Bandanteil", en: "Band cut" }),
    bandCutPercent: insert(t({ de: "Bandanteil {{percent}} %", en: "Band cut {{percent}} %" })),
    bandCutAfterEngineer: insert(
      t({
        de: "Bandanteil {{percent}} % nach Tontechnik",
        en: "Band cut {{percent}} % after sound engineers",
      }),
    ),
    profit: t({ de: "Gewinn", en: "Profit" }),
    minimum: insert(t({ de: "Mindestgage {{amount}}", en: "Minimum {{amount}}" })),
    fixed: insert(t({ de: "festgelegt {{amount}}", en: "fixed {{amount}}" })),
    expectedShare: {
      label: t({ de: "Dein voraussichtlicher Anteil", en: "Your expected share" }),
      open: t({
        de: "Noch offen: Die Einnahmen stehen nicht fest.",
        en: "Still open, the expected income isn't known yet.",
      }),
      hint: t({
        de: "Nur eine Schätzung nach dem aktuellen Stand, keine Zusage. Noch unbekannte Kosten, etwa für die Fahrt, sind nicht abgezogen. Die Abrechnung kann anders ausfallen.",
        en: "Only an estimate based on how things stand now, not a promise. Costs not known yet, such as travel, aren't deducted. The settlement may turn out differently.",
      }),
    },
    shortfall: insert(
      t({
        de: "Fehlbetrag {{amount}}, den das Bandkonto trägt",
        en: "Shortfall of {{amount}} the band account covers",
      }),
    ),
    scopes: {
      gig: t({ de: "Gig", en: "Gig" }),
      tour: t({ de: "Tour", en: "Tour" }),
      band: t({ de: "Band (kein Gig)", en: "Band (no gig)" }),
    },
  },
} satisfies Dictionary;
