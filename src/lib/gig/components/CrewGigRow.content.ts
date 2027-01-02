import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";
import hospitalityContent from "../../hospitality/hospitality.content";

export default {
  key: "CrewGigRow",
  content: {
    droppedOut: t({ de: "Du hast abgesagt", en: "You said you can't" }),
    getIn: enumsContent.content.timetableKind.getin,
    sleepingSpot: t({ de: "Schlafplatz", en: "Sleeping spot" }),
    lodgingType: hospitalityContent.content.lodgingType,
    numbered: hospitalityContent.content.numbered,
    noSpot: t({ de: "noch kein Schlafplatz", en: "no sleeping spot yet" }),
    notNeeded: t({ de: "nicht nötig", en: "not needed" }),
    car: t({ de: "Auto", en: "Car" }),
    noSeat: t({ de: "noch kein Platz", en: "no seat yet" }),
  },
} satisfies Dictionary;
