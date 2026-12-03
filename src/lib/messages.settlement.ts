import { t } from "intlayer";

export const settlementErrors = {
  booksLocked: t({ de: "Abgerechnet, erst wieder öffnen", en: "Settled, reopen it first" }),
  settledWithTour: t({ de: "Wird mit der Tour abgerechnet", en: "Settled with its tour" }),
  sharePaid: t({
    de: "Ein Anteil ist schon ausgezahlt: erst hier seine Auszahlung zurücknehmen, dann wieder öffnen.",
    en: "A share is already paid: take its payout back here first, then reopen.",
  }),
  shareOnInvoice: t({
    de: "Dieser Anteil wurde über eine Rechnung ausgezahlt: dort Ausgeglichen zurücknehmen.",
    en: "This share was paid through an invoice: untick its Ausgeglichen there.",
  }),
  shareInvoiced: t({
    de: "Ein Anteil steht auf einer Rechnung: erst ihre Haken zurücknehmen, dann sie zurückziehen.",
    en: "A share is on an invoice: untick its checks first, then withdraw it.",
  }),
  sharesTaken: t({ de: "Ein Anteil ist nicht mehr offen", en: "A share is no longer open" }),
  invoiceChecked: t({ de: "Schon abgehakt", en: "Already checked off" }),
  entryNotYours: t({
    de: "Du kannst nur eigene Ausgaben eintragen und ändern.",
    en: "You can only enter and change your own expenses.",
  }),
  entrySettled: t({
    de: "Diese Buchung ist schon abgehakt und kann nicht mehr geändert werden.",
    en: "This entry has been checked off and can no longer be changed.",
  }),
};
