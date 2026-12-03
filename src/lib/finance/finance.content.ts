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
    },
    openReceipt: insert(t({ de: "Beleg {{name}} öffnen", en: "Open receipt {{name}}" })),
    addExpense: t({ de: "Ausgabe eintragen", en: "Add an expense" }),
    addEntry: t({ de: "Buchung hinzufügen", en: "Add entry" }),
    allEntries: t({ de: "Alle Buchungen", en: "All entries" }),
    myEntries: t({ de: "Meine Buchungen", en: "My entries" }),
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
    },
    bookedCleared: t({
      de: "Gespeichert. Betrag, Datum, Kategorie oder Richtung haben sich geändert, darum ist der Haken „In EÜR“ entfernt.",
      en: "Saved. The amount, date, category or direction changed, so the “In the books” check was removed.",
    }),
    payouts: t({ de: "Auszahlungen", en: "Payouts" }),
    settle: t({ de: "Abrechnen", en: "Settle" }),
    bandCut: t({ de: "Bandanteil", en: "Band cut" }),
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
