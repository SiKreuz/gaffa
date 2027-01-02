import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

export default {
  key: "CrewTravelSection",
  content: {
    title: commonContent.content.travel,
    oneWay: t({ de: "einfache Strecke", en: "one way" }),
    returnTrip: t({ de: "Heimfahrt", en: "drive home" }),
    travelCost: t({ de: "Fahrtkosten", en: "Travel cost" }),
    roundTrip: t({
      de: "Hin- und Rückfahrt, mit Maut und Parken, falls eingetragen",
      en: "There and back, with tolls and parking if entered",
    }),
    noRoute: t({ de: "Noch keine Strecke.", en: "No route yet." }),
    openInMaps: t({ de: "In Google Maps öffnen", en: "Open in Google Maps" }),
  },
} satisfies Dictionary;
