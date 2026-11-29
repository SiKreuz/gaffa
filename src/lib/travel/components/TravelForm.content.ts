import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import travelContent from "../travel.content";

export default {
  key: "TravelForm",
  content: {
    home: travelContent.content.home,
    fromTour: insert(
      t({
        de: "Autos und Spritpreis kommen von der Tour „{{tour}}“.",
        en: "Cars and fuel price come from the tour “{{tour}}”.",
      }),
    ),
    override: t({ de: "Für diesen Gig anpassen", en: "Adjust for this gig" }),
    own: t({
      de: "Eigene Autos und Spritpreise für diesen Gig.",
      en: "Own cars and fuel prices for this gig.",
    }),
    revert: t({ de: "Wieder von Tour übernehmen", en: "Take over from the tour again" }),
    legDistance: t({ de: "Anfahrt (km)", en: "Drive there (km)" }),
    distance: t({ de: "Strecke (km, einfach)", en: "Distance (km, one way)" }),
    from: insert(t({ de: "von {{origin}}", en: "from {{origin}}" })),
    duration: t({ de: "Fahrzeit (min)", en: "Drive time (min)" }),
    returnKm: t({ de: "Heimfahrt (km)", en: "Drive home (km)" }),
    returnMin: t({ de: "Heimfahrt (min)", en: "Drive home (min)" }),
    tolls: t({ de: "Maut / Parken (€)", en: "Tolls / parking (€)" }),
    roundTrip: t({
      de: "Hin & zurück, je Auto mit eigenem Verbrauch und Km-Pauschale",
      en: "There and back, each car with its own consumption and mileage rate",
    }),
    thereAndHome: t({
      de: "Anfahrt und Heimfahrt, je Auto mit eigenem Verbrauch und Km-Pauschale",
      en: "Drive there and home, each car with its own consumption and mileage rate",
    }),
    onlyThere: t({
      de: "Nur Anfahrt – danach geht es zum nächsten Tour-Gig",
      en: "Only the drive there – then on to the next tour gig",
    }),
  },
} satisfies Dictionary;
