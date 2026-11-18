import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

export default {
  key: "CrewTravelSection",
  content: {
    title: commonContent.content.travel,
    oneWay: t({ de: "einfache Strecke", en: "one way" }),
    returnTrip: t({ de: "Heimfahrt", en: "drive home" }),
    noRoute: t({ de: "Noch keine Strecke.", en: "No route yet." }),
    openInMaps: t({ de: "In Google Maps öffnen", en: "Open in Google Maps" }),
    cars: t({ de: "Autos", en: "Cars" }),
  },
} satisfies Dictionary;
