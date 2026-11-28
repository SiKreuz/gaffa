import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../enums.content";

export default {
  key: "travel",
  content: {
    fuelType: enumsContent.content.fuelType,
    cars: t({ de: "Autos", en: "Cars" }),
    home: t({ de: "zu Hause", en: "home" }),
    routeProblem: enumsContent.content.routeProblem,
  },
} satisfies Dictionary;
