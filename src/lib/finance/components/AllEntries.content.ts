import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import financeContent from "../finance.content";

export default {
  key: "AllEntries",
  content: {
    title: financeContent.content.allEntries,
    filters: t({ de: "Filter", en: "Filters" }),
    scope: t({ de: "Wofür", en: "For" }),
    state: t({ de: "Stand", en: "State" }),
    person: t({ de: "Person", en: "Person" }),
    all: t({ de: "Alle", en: "All" }),
    scopes: financeContent.content.scopes,
    states: {
      open: financeContent.content.states.open,
      settled: financeContent.content.states.paidBack,
    },
    noEntries: t({ de: "Noch keine Buchungen", en: "No entries yet" }),
    noMatch: t({ de: "Keine Buchung passt zum Filter.", en: "No entry matches the filter." }),
  },
} satisfies Dictionary;
