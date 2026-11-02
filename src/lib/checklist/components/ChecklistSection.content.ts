import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";
import enumsContent from "../../enums.content";
import checklistContent from "../checklist.content";

export default {
  key: "ChecklistSection",
  content: {
    title: t({ de: "Checkliste", en: "Checklist" }),
    applyTemplate: t({ de: "Checkliste: Vorlage übernehmen", en: "Checklist: apply template" }),
    progress: insert(
      t({ de: "{{done}} von {{total}} erledigt", en: "{{done}} of {{total}} done" }),
    ),
    newTask: t({ de: "Neue Aufgabe", en: "New task" }),
    newTaskPlaceholder: t({ de: "Aufgabe hinzufügen …", en: "Add a task …" }),
    due: checklistContent.content.dueField,
    add: commonContent.content.add,
    phase: enumsContent.content.checklistPhase,
    quickDue: enumsContent.content.checklistQuickDue,
  },
} satisfies Dictionary;
