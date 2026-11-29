import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../enums.content";

export default {
  key: "travel",
  content: {
    fuelType: enumsContent.content.fuelType,
    cars: t({ de: "Autos", en: "Cars" }),
    consumption: insert(t({ de: "{{value}} l/100 km", en: "{{value}} l/100 km" })),
    ratePerKm: insert(t({ de: "{{value}}/km", en: "{{value}}/km" })),
    seatCount: plural({
      one: t({ de: "{{count}} Platz", en: "{{count}} seat" }),
      other: t({ de: "{{count}} Plätze", en: "{{count}} seats" }),
    }),
    home: t({ de: "zu Hause", en: "home" }),
    routeProblem: enumsContent.content.routeProblem,
  },
} satisfies Dictionary;
