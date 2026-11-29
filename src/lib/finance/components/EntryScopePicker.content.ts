import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import financeContent from "../finance.content";

export default {
  key: "EntryScopePicker",
  content: {
    scope: t({ de: "Wofür", en: "For" }),
    scopes: financeContent.content.scopes,
    close: commonContent.content.close,
    gig: t({ de: "Welcher Gig", en: "Which gig" }),
    pickGig: t({ de: "Gig wählen", en: "Choose a gig" }),
    searchGig: t({ de: "Gig suchen", en: "Search gigs" }),
    noGig: t({ de: "Kein Gig gefunden", en: "No gig found" }),
    tour: t({ de: "Welche Tour", en: "Which tour" }),
    pickTour: t({ de: "Tour wählen", en: "Choose a tour" }),
    searchTour: t({ de: "Tour suchen", en: "Search tours" }),
    noTour: t({ de: "Keine Tour gefunden", en: "No tour found" }),
  },
} satisfies Dictionary;
