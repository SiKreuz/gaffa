import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";
import navigationContent from "#lib/navigation.content.js";

import financeContent from "../finance.content";

export default {
  key: "Payouts",
  content: {
    title: navigationContent.content.finances,
    empty: t({
      de: "Alles ausgeglichen: Die Band schuldet niemandem etwas, und niemand hat noch Geld der Band.",
      en: "All square: the band owes nobody anything, and nobody still holds the band's money.",
    }),
    openToPay: insert(
      t({ de: "Offen: {{amount}} auszuzahlen", en: "Open: {{amount}} to pay out" }),
    ),
    toCollect: insert(t({ de: "{{amount}} einzuzahlen", en: "{{amount}} to collect" })),
    toPay: t({ de: "auszuzahlen", en: "to pay out" }),
    owesBand: t({ de: "schuldet der Band", en: "owes the band" }),
    even: t({ de: "ausgeglichen", en: "all square" }),
    items: insert(t({ de: "Offene Posten von {{name}}", en: "Open items of {{name}}" })),
    share: t({ de: "Anteil", en: "Share" }),
    paidByThem: financeContent.content.paidByMe,
    cashHeld: t({ de: "Bar eingenommen", en: "Cash taken" }),
    categories: enumsContent.content.ledgerCategory,
    band: financeContent.content.scopes.band,
    paid: t({ de: "Bezahlt", en: "Paid" }),
    markPaid: insert(t({ de: "Bezahlt: {{item}}", en: "Paid: {{item}}" })),
    allPaid: t({ de: "Alles als bezahlt markieren", en: "Mark everything paid" }),
    collected: t({ de: "Als eingezahlt markieren", en: "Mark as paid in" }),
    recentlyPaid: t({ de: "Zuletzt bezahlt", en: "Recently paid" }),
    recentlyPaidHint: t({
      de: "Die letzten 30 Tage. Ein abgehakter Posten ist gesperrt, bis er wieder geöffnet wird.",
      en: "The last 30 days. A ticked item is locked until it is undone.",
    }),
    allPaidHint: t({
      de: "Alle abgehakten Posten. Ein abgehakter Posten ist gesperrt, bis er wieder geöffnet wird.",
      en: "Every ticked item. A ticked item is locked until it is undone.",
    }),
    showOlder: t({ de: "Ältere anzeigen", en: "Show older" }),
    showRecent: t({ de: "Nur die letzten 30 Tage", en: "Only the last 30 days" }),
    paidStamp: insert(
      t({ de: "Bezahlt am {{date}} von {{name}}", en: "Paid on {{date}} by {{name}}" }),
    ),
    paidOn: insert(t({ de: "Bezahlt am {{date}}", en: "Paid on {{date}}" })),
    undoLabel: t({ de: "Rückgängig", en: "Undo" }),
    undo: insert(t({ de: "Rückgängig: {{item}}", en: "Undo: {{item}}" })),
    bankHint: t({
      de: "Überwiesen wird über die Bank. Hier wird nur festgehalten, dass es passiert ist.",
      en: "The transfer itself happens at the bank. This page only records that it happened.",
    }),
  },
} satisfies Dictionary;
