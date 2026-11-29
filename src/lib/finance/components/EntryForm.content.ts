import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import enumsContent from "#lib/enums.content.js";

export default {
  key: "EntryForm",
  content: {
    newTitle: t({ de: "Neue Buchung", en: "New entry" }),
    editTitle: t({ de: "Buchung bearbeiten", en: "Edit entry" }),
    direction: t({ de: "Richtung", en: "Direction" }),
    directions: enumsContent.content.ledgerDirection,
    category: t({ de: "Kategorie", en: "Category" }),
    categories: enumsContent.content.ledgerCategory,
    amount: t({ de: "Betrag (€)", en: "Amount (€)" }),
    date: t({ de: "Datum", en: "Date" }),
    dateHint: t({ de: "Wann bezahlt oder erhalten", en: "When it was paid or received" }),
    note: commonContent.content.note,
    notePlaceholder: t({ de: "z. B. Diesel Bus", en: "e.g. diesel for the van" }),
    delete: commonContent.content.delete,
    deleteQuestion: t({ de: "Diese Buchung löschen?", en: "Delete this entry?" }),
  },
} satisfies Dictionary;
