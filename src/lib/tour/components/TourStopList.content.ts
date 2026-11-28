import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import travelContent from "#lib/travel/travel.content.js";

export default {
  key: "TourStopList",
  content: {
    ownTravel: t({ de: "eigene Fahrt", en: "own travel" }),
    from: insert(t({ de: "von {{origin}}", en: "from {{origin}}" })),
    home: travelContent.content.home,
    distanceMissing: t({ de: "Strecke fehlt", en: "distance missing" }),
    returnMissing: t({ de: "Heimfahrt fehlt", en: "drive home missing" }),
    routeProblem: travelContent.content.routeProblem,
    kmHome: insert(t({ de: "{{km}} km heim", en: "{{km}} km home" })),
  },
} satisfies Dictionary;
