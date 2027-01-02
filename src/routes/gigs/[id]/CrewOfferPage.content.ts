import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";
import financeContent from "#lib/finance/finance.content.js";
import gigContent from "#lib/gig/gig.content.js";
import navigationContent from "#lib/navigation.content.js";

const { expectedShare } = financeContent.content;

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
    pay: expectedShare.label,
    payOpen: expectedShare.open,
    payHint: expectedShare.hint,
    departure: enumsContent.content.timetableKind.departure,
    getIn: enumsContent.content.timetableKind.getin,
    show: enumsContent.content.timetableKind.show,
  },
} satisfies Dictionary;
