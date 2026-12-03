import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "MyInvoices",
  content: {
    title: t({ de: "Meine Rechnungen", en: "My invoices" }),
    none: t({ de: "Noch keine Rechnung eingereicht.", en: "No invoice handed in yet." }),
    invoiceOf: insert(t({ de: "Rechnung vom {{date}}", en: "Invoice of {{date}}" })),
    waiting: t({ de: "wartet auf Auszahlung", en: "waiting for payout" }),
    paidOn: insert(t({ de: "Ausgezahlt am {{date}}", en: "Paid out on {{date}}" })),
    openFile: insert(t({ de: "Rechnung {{name}} öffnen", en: "Open invoice {{name}}" })),
    withdraw: t({ de: "Zurückziehen", en: "Withdraw" }),
    withdrawOf: insert(t({ de: "{{invoice}} zurückziehen", en: "Withdraw the {{invoice}}" })),
    withdrawQuestion: t({
      de: "Rechnung zurückziehen? Ihre Anteile sind dann wieder offen.",
      en: "Withdraw the invoice? Its shares become open again.",
    }),
  },
} satisfies Dictionary;
