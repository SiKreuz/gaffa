import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "MyShares",
  content: {
    notInvoiced: t({ de: "Noch nicht in Rechnung gestellt", en: "Not invoiced yet" }),
    fromSettled: t({
      de: plural({ one: "aus {{count}} Abrechnung", other: "aus {{count}} Abrechnungen" }),
      en: plural({ one: "from {{count}} settlement", other: "from {{count}} settlements" }),
    }),
    waiting: insert(
      t({ de: "{{amount}} warten auf Auszahlung", en: "{{amount}} waiting for payout" }),
    ),
    paid: t({ de: "Ausgezahlt", en: "Paid out" }),
    uploaded: t({ de: "Rechnung eingereicht.", en: "Invoice handed in." }),
    withdrawn: t({ de: "Rechnung zurückgezogen.", en: "Invoice withdrawn." }),
    paidOn: insert(t({ de: "am {{date}}", en: "on {{date}}" })),
  },
} satisfies Dictionary;
