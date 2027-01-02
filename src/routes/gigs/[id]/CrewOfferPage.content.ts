import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";
import navigationContent from "#lib/navigation.content.js";

export default {
  key: "CrewOfferPage",
  content: {
    breadcrumbs: t({ de: "Brotkrumen", en: "Breadcrumbs" }),
    gigs: navigationContent.content.gigs,
    heading: t({ de: "Kannst du die Tontechnik machen?", en: "Can you run the sound?" }),
    hint: t({
      de: "Die Band sieht deine Antwort und wählt danach aus. Wirst du eingetragen, siehst du hier alles zum Gig.",
      en: "The band sees your answer and then picks someone. Once they pick you, you see everything about the gig here.",
    }),
    departure: enumsContent.content.timetableKind.departure,
    getIn: enumsContent.content.timetableKind.getin,
    show: enumsContent.content.timetableKind.show,
  },
} satisfies Dictionary;
