import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import checklistContent from "../checklist.content";

export default {
  key: "ChecklistEditor",
  content: {
    task: checklistContent.content.task,
    removeTask: checklistContent.content.removeTask,
    fixed: t({
      de: "Setzt Zahlung oder GEMA und lässt sich deshalb nicht löschen",
      en: "Sets the payment or GEMA, so it can't be deleted",
    }),
  },
} satisfies Dictionary;
