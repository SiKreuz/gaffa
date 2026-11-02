import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "checklist",
  content: {
    task: t({ de: "Aufgabe", en: "Task" }),
    removeTask: insert(t({ de: "{{task}} entfernen", en: "Remove {{task}}" })),
    dueField: t({ de: "Fällig", en: "Due" }),
    due: {
      yesterday: t({ de: "seit gestern", en: "yesterday" }),
      daysAgo: insert(t({ de: "seit {{days}} Tagen", en: "{{days}} days ago" })),
      today: t({ de: "heute", en: "today" }),
      tomorrow: t({ de: "morgen", en: "tomorrow" }),
      inDays: insert(t({ de: "in {{days}} Tagen", en: "in {{days}} days" })),
      until: insert(t({ de: "bis {{date}}", en: "by {{date}}" })),
    },
    tasks: {
      done: t({ de: "erledigt", en: "done" }),
      open: insert(t({ de: "{{count}} offen", en: "{{count}} open" })),
    },
  },
} satisfies Dictionary;
