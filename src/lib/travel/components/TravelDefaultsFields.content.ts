import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import travelContent from "../travel.content";

const { fuelType, cars, ratePerKm } = travelContent.content;

export default {
  key: "TravelDefaultsFields",
  content: {
    fuelType,
    cars,
    ratePerKm,
    seats: insert(t({ de: "{{seats}} Plätze", en: "{{seats}} seats" })),
    scarceSeats: insert(
      t({
        de: "Nur {{seats}} Sitzplätze für {{people}} Personen.",
        en: "Only {{seats}} seats for {{people}} people.",
      }),
    ),
    noCars: t({ de: "Noch keine Autos –", en: "No cars yet –" }),
    addCars: t({ de: "jetzt anlegen", en: "add one" }),
    dieselPrice: t({ de: "Diesel (€/l)", en: "Diesel (€/l)" }),
    petrolPrice: t({ de: "Benzin (€/l)", en: "Petrol (€/l)" }),
    emptyIsDefault: t({ de: "Leer = Standard", en: "Empty = default" }),
  },
} satisfies Dictionary;
