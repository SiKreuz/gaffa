import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import enumsContent from "../../enums.content";
import hospitalityContent from "../hospitality.content";

export default {
  key: "AccommodationSection",
  content: {
    title: commonContent.content.accommodation,
    type: commonContent.content.type,
    notSet: t({ de: "Nicht festgelegt", en: "Not set" }),
    accommodationType: enumsContent.content.accommodationType,
    name: t({ de: "Bei / Name", en: "Host / name" }),
    beds: t({ de: "Schlafplätze", en: "Beds" }),
    address: t({ de: "Adresse", en: "Address" }),
    checkIn: t({ de: "Check-in ab", en: "Check-in from" }),
    extras: t({ de: "Extras", en: "Extras" }),
    withBreakfast: t({ de: "mit Frühstück", en: "with breakfast" }),
    promoterPays: t({ de: "zahlt Veranstalter", en: "paid by the promoter" }),
    link: t({ de: "Link", en: "Link" }),
    open: t({ de: "Öffnen", en: "Open" }),
    notes: hospitalityContent.content.notes,
    linkOrBooking: t({ de: "Link / Buchung", en: "Link / booking" }),
    breakfastIncluded: t({ de: "Frühstück inklusive", en: "Breakfast included" }),
    paidByPromoter: t({ de: "Zahlt der Veranstalter", en: "Paid by the promoter" }),
    notesPlaceholder: t({
      de: "Schlafsäcke mitbringen, Schlüsselübergabe …",
      en: "Bring sleeping bags, key handover …",
    }),
  },
} satisfies Dictionary;
