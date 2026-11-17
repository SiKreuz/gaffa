import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../../../lib/enums.content";
import gigContent from "../../../../lib/gig/gig.content";
import hospitalityContent from "../../../../lib/hospitality/hospitality.content";

export default {
  key: "DaysheetPage",
  content: {
    title: insert(
      t({ de: "{{band}} · Tagesplan · {{title}}", en: "{{band}} · Day sheet · {{title}}" }),
    ),
    daysheet: gigContent.content.daysheet,
    backToGig: t({ de: "Zum Gig", en: "Back to the gig" }),
    print: gigContent.content.print,
    playtime: t({ de: "Spielzeit", en: "Playing time" }),
    timetable: gigContent.content.timetable,
    contacts: gigContent.content.contacts,
    loadIn: gigContent.content.loadIn,
    hospitality: gigContent.content.hospitality,
    food: t({ de: "Essen", en: "Food" }),
    catering: t({ de: "Catering vor Ort", en: "Catering on site" }),
    noCatering: t({ de: "kein Catering", en: "no catering" }),
    buyout: t({ de: "Essensgeld (Buyout)", en: "Food money (buyout)" }),
    drinks: t({ de: "Getränke", en: "Drinks" }),
    notes: gigContent.content.notes,
    accommodation: gigContent.content.accommodation,
    notNeeded: hospitalityContent.content.notNeeded,
    timetableKind: enumsContent.content.timetableKind,
  },
} satisfies Dictionary;
