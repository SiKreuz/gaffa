import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";

export default {
  key: "RehearsalEditor",
  content: {
    scope: t({ de: "Was ändern?", en: "What to change?" }),
    onlyThis: t({ de: "Nur diese Probe", en: "Only this rehearsal" }),
    following: t({ de: "Diese und alle folgenden", en: "This and all following" }),
    onlyThisNote: t({
      de: "Nur dieser Termin ändert sich. Spätere Änderungen an der Serie lassen ihn aus.",
      en: "Only this date changes. Later changes to the series leave it alone.",
    }),
    saveSeries: t({ de: "Serie speichern", en: "Save series" }),
    cancelRehearsal: t({ de: "Probe absagen", en: "Call off rehearsal" }),
    delete: commonContent.content.delete,
    confirmDelete: insert(
      t({ de: "Probe am {{date}} löschen?", en: "Delete the rehearsal on {{date}}?" }),
    ),
  },
} satisfies Dictionary;
