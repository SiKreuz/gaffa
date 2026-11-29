import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import navigationContent from "#lib/navigation.content.js";
import travelContent from "#lib/travel/travel.content.js";

export default {
  key: "CarsPage",
  content: {
    cars: navigationContent.content.cars,
    newCar: t({ de: "Neues Auto", en: "New car" }),
    cancel: commonContent.content.cancel,
    create: t({ de: "Anlegen", en: "Create" }),
    fuelType: travelContent.content.fuelType,
    consumption: travelContent.content.consumption,
    ratePerKm: travelContent.content.ratePerKm,
    seats: travelContent.content.seatCount,
    noCars: t({
      de: "Noch keine Autos. Pro Gig und Tour wählt ihr aus, welche Autos fahren.",
      en: "No cars yet. For each gig and tour you choose which cars drive.",
    }),
  },
} satisfies Dictionary;
