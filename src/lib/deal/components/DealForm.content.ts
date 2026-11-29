import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import type { DealType } from "#lib/enums.js";

import type { CostsLabel, DepositLabel, FeeLabel } from "../deal";
import dealContent from "../deal.content";

const { dealType, breakEven } = dealContent.content;

export default {
  key: "DealForm",
  content: {
    deal: t({ de: "Deal", en: "Deal" }),
    dealType,
    breakEven,
    descriptions: {
      fixedFee: t({
        de: "Fester Betrag, unabhängig vom Ticketverkauf.",
        en: "A fixed amount, regardless of ticket sales.",
      }),
      doorDeal: t({
        de: "Wir bekommen einen Prozentsatz der Ticketeinnahmen, ggf. nach Abzug der Kosten.",
        en: "We get a percentage of the ticket revenue, possibly after costs.",
      }),
      versus: t({
        de: "Garantie oder Prozent der Tür – je nachdem, was höher ist.",
        en: "A guarantee or a percentage of the door, whichever is higher.",
      }),
      venueRental: t({
        de: "Wir zahlen Miete und behalten dafür alle Ticketeinnahmen.",
        en: "We pay rent and keep all ticket revenue in return.",
      }),
      donation: t({
        de: "Keine feste Gage, Einnahmen über Hut oder Spenden.",
        en: "No fixed fee, income from the hat or donations.",
      }),
      unpaid: t({
        de: "Kein Geld – z. B. Promo- oder Benefiz-Gig.",
        en: "No money, e.g. a promo or benefit gig.",
      }),
    } satisfies Record<DealType, unknown>,
    optional: t({ de: "Optional.", en: "Optional." }),
    feeLabel: {
      fee: t({ de: "Gage (€)", en: "Fee (€)" }),
      guarantee: t({ de: "Garantie (€)", en: "Guarantee (€)" }),
      hat: t({ de: "Erwartet im Hut (€)", en: "Expected in the hat (€)" }),
    } satisfies Record<FeeLabel, unknown>,
    doorPercent: t({ de: "Anteil Tür (%)", en: "Door share (%)" }),
    rent: t({ de: "Miete (€)", en: "Rent (€)" }),
    costsLabel: {
      promoter: t({ de: "Abzüge des Veranstalters (€)", en: "Promoter deductions (€)" }),
      own: t({ de: "Eigene Kosten (€)", en: "Own costs (€)" }),
    } satisfies Record<CostsLabel, unknown>,
    costsHint: t({ de: "z. B. Technik, Personal", en: "e.g. tech, staff" }),
    ticketPresale: t({ de: "Ticket VVK (€)", en: "Presale ticket (€)" }),
    ticketDoor: t({ de: "Ticket AK (€)", en: "Door ticket (€)" }),
    expectedAttendance: t({ de: "Erwartete Besucher", en: "Expected attendance" }),
    capacity: insert(t({ de: "Kapazität {{capacity}}", en: "Capacity {{capacity}}" })),
    calculation: t({ de: "Kalkulation", en: "Calculation" }),
    revenue: t({ de: "Ticketumsatz", en: "Ticket revenue" }),
    income: t({ de: "Unsere Einnahmen", en: "Our income" }),
    travel: t({ de: "Fahrtkosten", en: "Travel cost" }),
    support: t({ de: "Support-Gagen", en: "Support fees" }),
    net: t({ de: "Netto", en: "Net" }),
    perPerson: insert(t({ de: "pro Person ({{people}})", en: "per person ({{people}})" })),
    presaleLinks: t({ de: "Vorverkaufs-Links", en: "Presale links" }),
    addLink: t({ de: "Link hinzufügen", en: "Add link" }),
    linkLabel: t({ de: "Bezeichnung", en: "Label" }),
    linkLabelPlaceholder: t({ de: "z. B. Eventim", en: "e.g. Eventim" }),
    url: t({ de: "URL", en: "URL" }),
    depositLabel: {
      toUs: t({ de: "Anzahlung an uns (€)", en: "Deposit to us (€)" }),
      toVenue: t({ de: "Anzahlung an die Venue (€)", en: "Deposit to the venue (€)" }),
    } satisfies Record<DepositLabel, unknown>,
    notes: t({ de: "Notizen zum Deal", en: "Deal notes" }),
    notesPlaceholder: t({
      de: "Merch-Provision, Gästeliste, Sonderabsprachen …",
      en: "Merch commission, guest list, special arrangements …",
    }),
  },
} satisfies Dictionary;
