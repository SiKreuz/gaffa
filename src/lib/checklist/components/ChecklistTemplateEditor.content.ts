import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";
import checklistContent from "../checklist.content";

export default {
  key: "ChecklistTemplateEditor",
  content: {
    task: checklistContent.content.task,
    removeTask: checklistContent.content.removeTask,
    checksWhen: t({ de: "Hakt sich ab, wenn …", en: "Checks itself when …" }),
    byHand: t({ de: "Von Hand", en: "By hand" }),
    empty: t({ de: "Die Vorlage ist leer.", en: "The template is empty." }),
    addTask: t({ de: "Aufgabe hinzufügen", en: "Add task" }),
    check: enumsContent.content.checklistCheck,
    phase: enumsContent.content.checklistPhase,
  },
} satisfies Dictionary;
