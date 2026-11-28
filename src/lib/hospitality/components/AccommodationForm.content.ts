import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import messagesContent from "#lib/messages.content.js";

import hospitalityContent from "../hospitality.content";

export default {
  key: "AccommodationForm",
  content: {
    need: t({ de: "Brauchen wir Schlafplätze?", en: "Do we need places to sleep?" }),
    needed: t({ de: "Wir brauchen Schlafplätze", en: "We need places to sleep" }),
    notNeeded: hospitalityContent.content.notNeeded,
    addSpot: t({ de: "Schlafplatz hinzufügen", en: "Add a sleeping spot" }),
    numbered: hospitalityContent.content.numbered,
    type: commonContent.content.type,
    notSet: t({ de: "Nicht festgelegt", en: "Not set" }),
    lodgingType: hospitalityContent.content.lodgingType,
    name: t({ de: "Bei / Name", en: "Host / name" }),
    address: t({ de: "Adresse", en: "Address" }),
    addressNotPicked: messagesContent.content.validation.addressNotPicked,
    contact: hospitalityContent.content.contact,
    beds: t({ de: "Schlafplätze", en: "Beds" }),
    checkIn: t({ de: "Ankommen ab", en: "Arrive from" }),
    notes: hospitalityContent.content.notes,
    notesPlaceholder: t({
      de: "Schlafsäcke mitbringen, Schlüsselübergabe …",
      en: "Bring sleeping bags, key handover …",
    }),
    more: t({ de: "Buchung, Frühstück, Bezahlung", en: "Booking, breakfast, payment" }),
    linkOrBooking: t({ de: "Link / Buchung", en: "Link / booking" }),
    breakfastIncluded: t({ de: "Frühstück inklusive", en: "Breakfast included" }),
    paidByPromoter: t({ de: "Zahlt der Veranstalter", en: "Paid by the promoter" }),
  },
} satisfies Dictionary;
