import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

export default {
  key: "TaskBoard",
  content: {
    grouping: t({ de: "Gruppierung", en: "Grouping" }),
    byDue: t({ de: "Nach Fälligkeit", en: "By due date" }),
    byGig: t({ de: "Nach Gig", en: "By gig" }),
    overdue: t({ de: "Überfällig", en: "Overdue" }),
    soon: t({ de: "Diese Woche", en: "This week" }),
    later: t({ de: "Später", en: "Later" }),
    empty: t({ de: "Keine offenen Aufgaben.", en: "No open tasks." }),
    finances: navigationContent.content.finances,
  },
} satisfies Dictionary;
