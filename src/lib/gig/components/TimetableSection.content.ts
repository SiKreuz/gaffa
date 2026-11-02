import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import enumsContent from "../../enums.content";
import gigContent from "../gig.content";

export default {
  key: "TimetableSection",
  content: {
    title: gigContent.content.timetable,
    empty: t({ de: "Noch keine Zeiten eingetragen.", en: "No times entered yet." }),
    fixedHint: t({
      de: "Verbindliche Zeiten (Schloss) sind vom Veranstalter fix vorgegeben.",
      en: "Fixed times (lock) are set by the promoter.",
    }),
    addRow: t({ de: "Zeile hinzufügen", en: "Add row" }),
    kind: commonContent.content.type,
    start: t({ de: "Beginn", en: "Start" }),
    end: t({ de: "Ende", en: "End" }),
    note: commonContent.content.note,
    fixed: t({ de: "Verbindlich", en: "Fixed" }),
    flexible: t({ de: "Flexibel", en: "Flexible" }),
    timetableKind: enumsContent.content.timetableKind,
  },
} satisfies Dictionary;
