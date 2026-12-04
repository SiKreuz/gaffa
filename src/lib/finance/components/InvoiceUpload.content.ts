import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

export default {
  key: "InvoiceUpload",
  content: {
    title: t({ de: "Rechnung einreichen", en: "Hand in an invoice" }),
    person: t({ de: "Für wen?", en: "For whom?" }),
    forWhich: t({ de: "Für welche Gigs?", en: "Which gigs?" }),
    file: t({ de: "Rechnung", en: "Invoice" }),
    fileHint: t({
      de: "Die Rechnung schreibst du selbst. PDF oder Foto.",
      en: "You write the invoice yourself. PDF or photo.",
    }),
    fileInput: commonContent.content.fileInput,
    amount: t({
      de: "Betrag (Summe der gewählten Anteile)",
      en: "Amount (sum of the chosen shares)",
    }),
    shareOn: insert(t({ de: "{{name}} am {{date}}", en: "{{name}} on {{date}}" })),
    submit: t({ de: "Einreichen", en: "Hand in" }),
    nothingOpen: t({
      de: "Gerade ist kein abgerechneter Anteil offen.",
      en: "No settled share is open right now.",
    }),
  },
} satisfies Dictionary;
