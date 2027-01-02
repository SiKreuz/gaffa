import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

export default {
  key: "CarsPage",
  content: {
    cars: navigationContent.content.cars,
    newCar: t({ de: "Neues Auto", en: "New car" }),
    noCars: t({
      de: "Noch keine Autos. Pro Gig und Tour wählt ihr aus, welche Autos fahren.",
      en: "No cars yet. For each gig and tour you choose which cars drive.",
    }),
  },
} satisfies Dictionary;
