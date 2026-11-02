import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import dealContent from "../deal.content";

const { dealType, invoiceStatus, invoice, breakEven } = dealContent.content;

export default {
  key: "DealSection",
  content: {
    title: t({ de: "Deal & Tickets", en: "Deal & tickets" }),
    dealType,
    invoiceStatus,
    invoice,
    breakEven,
    feeOpen: t({ de: "Gage noch offen", en: "Fee still open" }),
    netPerPerson: insert(
      t({
        de: "netto · {{perPerson}} p. P. ({{people}})",
        en: "net · {{perPerson}} per person ({{people}})",
      }),
    ),
    percentOfDoor: insert(t({ de: "{{percent}} % der Tür", en: "{{percent}} % of the door" })),
    afterCosts: insert(t({ de: "nach {{costs}} Kosten", en: "after {{costs}} costs" })),
    guarantee: insert(t({ de: "{{fee}} Garantie", en: "{{fee}} guarantee" })),
    versus: insert(t({ de: "vs. {{percent}}", en: "vs. {{percent}}" })),
    rent: insert(t({ de: "{{rent}} Miete", en: "{{rent}} rent" })),
    plusCosts: insert(t({ de: "+ {{costs}} Kosten", en: "+ {{costs}} costs" })),
    tickets: t({ de: "Tickets", en: "Tickets" }),
    presale: insert(t({ de: "VVK {{price}}", en: "Presale {{price}}" })),
    door: insert(t({ de: "AK {{price}}", en: "Door {{price}}" })),
    expected: insert(t({ de: "{{count}} erwartet", en: "{{count}} expected" })),
    deposit: insert(t({ de: "{{amount}} Anzahlung", en: "{{amount}} deposit" })),
    gema: t({ de: "GEMA", en: "GEMA" }),
    gemaReported: t({ de: "gemeldet", en: "reported" }),
    gemaOpen: t({ de: "offen", en: "open" }),
    presaleLinks: t({ de: "Vorverkauf", en: "Presale" }),
    notes: commonContent.content.notes,
  },
} satisfies Dictionary;
