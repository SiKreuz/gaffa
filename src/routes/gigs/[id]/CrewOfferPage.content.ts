import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";
import gigContent from "#lib/gig/gig.content.js";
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
    bandUndecided: gigContent.content.bandUndecided,
    noMessage: t({
      de: "Schau wieder rein, du bekommst keine Nachricht.",
      en: "Check back here; you won't get a message.",
    }),
    pay: t({ de: "Dein voraussichtlicher Anteil", en: "Your expected share" }),
    payOpen: t({
      de: "Noch offen: Die Einnahmen stehen nicht fest.",
      en: "Still open, the expected income isn't known yet.",
    }),
    payHint: t({
      de: "Nur eine Schätzung nach dem aktuellen Stand, keine Zusage. Noch unbekannte Kosten, etwa für die Fahrt, sind nicht abgezogen. Die Abrechnung kann anders ausfallen.",
      en: "Only an estimate based on how things stand now, not a promise. Costs not known yet, such as travel, aren't deducted. The settlement may turn out differently.",
    }),
    departure: enumsContent.content.timetableKind.departure,
    getIn: enumsContent.content.timetableKind.getin,
    show: enumsContent.content.timetableKind.show,
  },
} satisfies Dictionary;
