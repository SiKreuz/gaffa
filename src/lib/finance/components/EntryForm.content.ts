import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import enumsContent from "#lib/enums.content.js";
import messagesContent from "#lib/messages.content.js";

import financeContent from "../finance.content";

export default {
  key: "EntryForm",
  content: {
    newTitle: t({ de: "Neue Buchung", en: "New entry" }),
    submitTitle: financeContent.content.addExpense,
    editTitle: t({ de: "Buchung bearbeiten", en: "Edit entry" }),
    submit: t({ de: "Eintragen", en: "Add" }),
    direction: t({ de: "Richtung", en: "Direction" }),
    directions: enumsContent.content.ledgerDirection,
    category: t({ de: "Kategorie", en: "Category" }),
    categories: enumsContent.content.ledgerCategory,
    amount: t({ de: "Betrag (€)", en: "Amount (€)" }),
    date: t({ de: "Datum", en: "Date" }),
    dateHint: t({ de: "Wann bezahlt oder erhalten", en: "When it was paid or received" }),
    note: commonContent.content.note,
    notePlaceholder: t({ de: "z. B. Diesel Bus", en: "e.g. diesel for the van" }),
    whoPaid: t({ de: "Wer hat bezahlt?", en: "Who paid?" }),
    whereIsCash: t({ de: "Wo ist das Geld?", en: "Where is the money?" }),
    bandAccount: financeContent.content.bandAccount,
    paidMyself: t({ de: "Selbst bezahlt", en: "Paid it myself" }),
    paidMyselfHint: t({
      de: "Die Band erstattet dir den Betrag",
      en: "The band pays you back",
    }),
    paidByBand: t({ de: "Vom Bandkonto bezahlt", en: "Paid from the band account" }),
    paidByBandHint: t({ de: "Nur zur Dokumentation", en: "Just for the record" }),
    alreadyPaid: t({ de: "Schon bezahlt", en: "Already paid" }),
    receipt: t({ de: "Beleg", en: "Receipt" }),
    receiptHint: t({
      de: "Foto aufnehmen oder Datei wählen: Bild oder PDF, höchstens 25 MB",
      en: "Take a photo or choose a file: image or PDF, at most 25 MB",
    }),
    fileInput: commonContent.content.fileInput,
    currentReceipt: insert(t({ de: "Angehängt: {{name}}", en: "Attached: {{name}}" })),
    removeReceipt: t({ de: "Beleg entfernen", en: "Remove the receipt" }),
    problems: messagesContent.content.validation,
    delete: commonContent.content.delete,
    deleteQuestion: t({ de: "Diese Buchung löschen?", en: "Delete this entry?" }),
  },
} satisfies Dictionary;
