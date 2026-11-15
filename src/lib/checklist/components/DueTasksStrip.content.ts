import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

export default {
  key: "DueTasksStrip",
  content: {
    label: navigationContent.content.tasks,
    overdue: insert(t({ de: "{{count}} überfällig", en: "{{count}} overdue" })),
    soon: insert(t({ de: "{{count}} diese Woche", en: "{{count}} this week" })),
    next: t({ de: "Als Nächstes:", en: "Next:" }),
    all: t({ de: "Alle Aufgaben", en: "All tasks" }),
  },
} satisfies Dictionary;
