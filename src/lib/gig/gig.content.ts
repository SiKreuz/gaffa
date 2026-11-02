import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

export default {
  key: "gig",
  content: {
    distance: t({ de: "Strecke", en: "Distance" }),
    net: t({ de: "Netto", en: "Net" }),
    tasks: t({ de: "Aufgaben", en: "Tasks" }),
    daysheet: t({ de: "Tagesplan", en: "Day sheet" }),
    upNext: t({ de: "Als Nächstes", en: "Up next" }),
    timetable: t({ de: "Zeitplan", en: "Schedule" }),
    lineup: t({ de: "Line-up", en: "Line-up" }),
    contacts: t({ de: "Venue & Kontakte", en: "Venue & contacts" }),
    hospitality: t({ de: "Essen & Getränke", en: "Food & drinks" }),
    accommodation: commonContent.content.accommodation,
    notes: commonContent.content.notes,
    loadIn: t({ de: "Ladezone / Parken", en: "Loading / parking" }),
    print: t({ de: "Drucken", en: "Print" }),
  },
} satisfies Dictionary;
