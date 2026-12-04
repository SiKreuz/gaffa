import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import financeContent from "../finance.content";

export default {
  key: "TodoList",
  content: {
    stats: t({ de: "Noch offen", en: "Still open" }),
    unfiled: t({ de: "Nicht abgelegt", en: "Not filed" }),
    unbooked: t({ de: "Nicht in EÜR", en: "Not in the books" }),
    unsettled: t({ de: "Nicht ausgeglichen", en: "Not settled" }),
    owed: insert(t({ de: "davon {{amount}} zurückzuzahlen", en: "{{amount}} of it to pay back" })),
    toPay: insert(t({ de: "{{amount}} zu bezahlen", en: "{{amount}} to pay" })),
    payOut: insert(
      t({ de: "{{amount}} Anteile auszuzahlen", en: "{{amount}} in shares to pay out" }),
    ),
    filters: t({ de: "Filter", en: "Filters" }),
    person: t({ de: "Person", en: "Person" }),
    everyone: t({ de: "Alle", en: "Everyone" }),
    kind: t({ de: "Art", en: "Kind" }),
    kinds: {
      all: t({ de: "Alle", en: "All" }),
      entries: t({ de: "Belege nach Gig", en: "Receipts by gig" }),
      invoices: t({ de: "Rechnungen der Mitglieder", en: "Members' invoices" }),
    },
    showDone: t({ de: "Erledigte zeigen", en: "Show finished" }),
    allDone: t({ de: "Alles erledigt. Nichts mehr offen.", en: "All done. Nothing left open." }),
    noMatch: t({
      de: "Für diese Auswahl ist nichts offen.",
      en: "Nothing is open for this selection.",
    }),
    title: financeContent.content.todo,
  },
} satisfies Dictionary;
