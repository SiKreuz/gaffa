import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import navigationContent from "#lib/navigation.content.js";

import financeContent from "../finance.content";

export default {
  key: "MyFinances",
  content: {
    title: navigationContent.content.finances,
    mine: t({ de: "Meine Buchungen", en: "My entries" }),
    noEntries: t({
      de: "Noch nichts eingereicht. Hast du etwas für die Band bezahlt? Reich den Beleg ein.",
      en: "Nothing submitted yet. Paid for something for the band? Submit the receipt.",
    }),
    submitReceipt: financeContent.content.submitReceipt,
    close: commonContent.content.close,
    gig: t({ de: "Gig", en: "Gig" }),
    pickGig: t({ de: "Gig wählen", en: "Choose a gig" }),
    searchGig: t({ de: "Gig suchen", en: "Search gigs" }),
    noGig: t({ de: "Kein Gig gefunden", en: "No gig found" }),
  },
} satisfies Dictionary;
