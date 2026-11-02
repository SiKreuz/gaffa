import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import travelContent from "../travel.content";

const { fuelType, cars } = travelContent.content;

export default {
  key: "TravelDefaultsFacts",
  content: {
    fuelType,
    cars,
    people: t({ de: "Personen", en: "People" }),
    noCars: t({ de: "keine", en: "none" }),
    onlySeats: insert(t({ de: "nur {{seats}} Sitzplätze", en: "only {{seats}} seats" })),
    fuelPrice: t({ de: "Spritpreis", en: "Fuel price" }),
    customPrice: t({ de: "(angepasst)", en: "(custom)" }),
  },
} satisfies Dictionary;
