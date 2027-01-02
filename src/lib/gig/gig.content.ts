import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import type { GigSectionGroupId, GigSectionId } from "./sections";

const timetable = t({ de: "Zeitplan", en: "Schedule" });
const lineup = t({ de: "Line-up", en: "Line-up" });
const contacts = t({ de: "Venue & Kontakte", en: "Venue & contacts" });
const hospitality = t({ de: "Essen & Getränke", en: "Food & drinks" });
const { accommodation, setlist, tech, deal, travel, files, settlement } = commonContent.content;

export default {
  key: "gig",
  content: {
    distance: t({ de: "Strecke", en: "Distance" }),
    net: t({ de: "Netto", en: "Net" }),
    tasks: t({ de: "Aufgaben", en: "Tasks" }),
    daysheet: t({ de: "Tagesplan", en: "Day sheet" }),
    cancelGig: t({ de: "Absagen", en: "Cancel gig" }),
    upNext: t({ de: "Als Nächstes", en: "Up next" }),
    timetable,
    lineup,
    contacts,
    hospitality,
    accommodation,
    notes: commonContent.content.notes,
    venueOpen: t({ de: "Venue noch offen", en: "Venue still open" }),
    loadIn: t({ de: "Ladezone / Parken", en: "Loading / parking" }),
    atFestival: t({ de: "Festival", en: "Festival" }),
    soundEngineerReads: t({
      de: "Auch die Tontechnik des Gigs kann das lesen.",
      en: "The gig’s sound engineer can read this too.",
    }),
    print: t({ de: "Drucken", en: "Print" }),
    sections: {
      timetable,
      setlist,
      lineup,
      contacts,
      tech,
      hospitality,
      accommodation,
      files,
      deal,
      travel,
      settlement,
    } satisfies Record<GigSectionId, unknown>,
    sectionGroups: {
      flow: {
        title: t({ de: "Ablauf", en: "Running order" }),
        question: t({ de: "Wann passiert was?", en: "What happens when?" }),
      },
      place: {
        title: t({ de: "Ort & Leute", en: "Place & people" }),
        question: t({ de: "Wo und mit wem?", en: "Where and with whom?" }),
      },
      supplies: {
        title: t({ de: "Technik & Versorgung", en: "Tech & supplies" }),
        question: t({ de: "Was brauchen wir?", en: "What do we need?" }),
      },
      money: {
        title: t({ de: "Geld & Reise", en: "Money & travel" }),
        question: t({ de: "Was bleibt übrig?", en: "What's left over?" }),
      },
      trip: {
        title: t({ de: "Reise", en: "Travel" }),
        question: t({ de: "Wie kommen wir hin?", en: "How do we get there?" }),
      },
    } satisfies Record<GigSectionGroupId, unknown>,
  },
} satisfies Dictionary;
