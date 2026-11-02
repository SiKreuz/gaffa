import { t } from "intlayer";
import type { Dictionary } from "intlayer";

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
    kind: t({ de: "Art", en: "Type" }),
    start: t({ de: "Beginn", en: "Start" }),
    end: t({ de: "Ende", en: "End" }),
    note: t({ de: "Notiz", en: "Note" }),
    fixed: t({ de: "Verbindlich", en: "Fixed" }),
    flexible: t({ de: "Flexibel", en: "Flexible" }),
    timetableKind: enumsContent.content.timetableKind,
  },
} satisfies Dictionary;
