import { t } from "intlayer";
import type { Dictionary } from "intlayer";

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
    accommodation: t({ de: "Übernachtung", en: "Accommodation" }),
    notes: t({ de: "Notizen", en: "Notes" }),
    loadIn: t({ de: "Ladezone / Parken", en: "Loading / parking" }),
    print: t({ de: "Drucken", en: "Print" }),
  },
} satisfies Dictionary;
