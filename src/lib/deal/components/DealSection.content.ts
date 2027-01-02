import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import type { InvoiceStatus } from "#lib/enums.js";

import type { DepositLabel, PaidDirection } from "../deal";
import dealContent from "../deal.content";

const { dealType, breakEven } = dealContent.content;

export default {
  key: "DealSection",
  content: {
    title: commonContent.content.deal,
    dealType,
    breakEven,
    feeOpen: t({ de: "Gage noch offen", en: "Fee still open" }),
    net: t({ de: "netto", en: "net" }),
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
    paymentLabel: t({ de: "Zahlung", en: "Payment" }),
    payment: {
      in: {
        open: t({ de: "Offen", en: "Open" }),
        invoiced: t({ de: "Rechnung gestellt", en: "Invoiced" }),
        paid: t({ de: "Gage erhalten", en: "Fee received" }),
      },
      out: {
        open: t({ de: "Miete offen", en: "Rent open" }),
        invoiced: t({ de: "Miete offen", en: "Rent open" }),
        paid: t({ de: "Miete bezahlt", en: "Rent paid" }),
      },
    } satisfies Record<PaidDirection, Record<InvoiceStatus, unknown>>,
    deposit: {
      toUs: insert(t({ de: "{{amount}} Anzahlung an uns", en: "{{amount}} deposit to us" })),
      toVenue: insert(
        t({ de: "{{amount}} Anzahlung an die Venue", en: "{{amount}} deposit to the venue" }),
      ),
    } satisfies Record<DepositLabel, unknown>,
    presaleLinks: t({ de: "Vorverkauf", en: "Presale" }),
    notes: commonContent.content.notes,
  },
} satisfies Dictionary;
