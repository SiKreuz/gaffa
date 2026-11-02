import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import travelContent from "../travel.content";

const { fuelType, cars } = travelContent.content;

export default {
  key: "TravelDefaultsFields",
  content: {
    fuelType,
    cars,
    seats: insert(t({ de: "{{seats}} Plätze", en: "{{seats}} seats" })),
    scarceSeats: insert(
      t({
        de: "Nur {{seats}} Sitzplätze für {{people}} Personen.",
        en: "Only {{seats}} seats for {{people}} people.",
      }),
    ),
    noCars: t({ de: "Noch keine Autos angelegt –", en: "No cars yet –" }),
    addInSettings: t({ de: "in den Einstellungen hinzufügen", en: "add them in the settings" }),
    dieselPrice: t({ de: "Diesel (€/l)", en: "Diesel (€/l)" }),
    petrolPrice: t({ de: "Benzin (€/l)", en: "Petrol (€/l)" }),
    emptyIsDefault: t({ de: "Leer = Standard", en: "Empty = default" }),
  },
} satisfies Dictionary;
