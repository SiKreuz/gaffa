import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import travelContent from "../travel.content";

export default {
  key: "TravelSection",
  content: {
    title: commonContent.content.travel,
    home: travelContent.content.home,
    from: insert(t({ de: "Anfahrt von {{origin}}", en: "Drive from {{origin}}" })),
    oneWay: t({ de: "einfache Strecke", en: "one way" }),
    returnMissing: t({ de: "Heimfahrt fehlt", en: "Drive home missing" }),
    returnTrip: t({ de: "Heimfahrt", en: "drive home" }),
    noRoute: t({
      de: "Noch keine Strecke – sie wird beim nächsten Speichern berechnet.",
      en: "No route yet – it is calculated on the next save.",
    }),
    waitingForVenue: t({
      de: "Die Strecke wird berechnet, sobald der Gig eine Venue hat.",
      en: "The route is calculated once the gig has a venue.",
    }),
    routeProblem: travelContent.content.routeProblem,
    openInMaps: t({ de: "In Google Maps öffnen", en: "Open in Google Maps" }),
    noHomeAddress: t({
      de: "Für die Route fehlt die Startadresse –",
      en: "The route needs a start address –",
    }),
    enterInSettings: t({ de: "in den Einstellungen eintragen", en: "enter it in the settings" }),
    askAdmin: t({ de: "ein Admin trägt sie ein", en: "an admin enters it" }),
    inheritedBefore: t({
      de: "Autos und Spritpreis: Von Tour",
      en: "Cars and fuel price: taken from tour",
    }),
    inheritedAfter: t({ de: "übernommen", en: "" }),
    travelCost: t({ de: "Fahrtkosten", en: "Travel cost" }),
    includingTolls: insert(
      t({ de: "inkl. {{tolls}} Maut/Parken", en: "incl. {{tolls}} tolls/parking" }),
    ),
  },
} satisfies Dictionary;
