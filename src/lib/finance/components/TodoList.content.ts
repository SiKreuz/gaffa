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
    filters: t({ de: "Filter", en: "Filters" }),
    person: t({ de: "Person", en: "Person" }),
    everyone: t({ de: "Alle", en: "Everyone" }),
    showDone: t({ de: "Erledigte zeigen", en: "Show finished" }),
    allDone: t({ de: "Alles erledigt. Nichts mehr offen.", en: "All done. Nothing left open." }),
    noMatch: t({
      de: "Für diese Person ist nichts offen.",
      en: "Nothing is open for this person.",
    }),
    title: financeContent.content.todo,
  },
} satisfies Dictionary;
