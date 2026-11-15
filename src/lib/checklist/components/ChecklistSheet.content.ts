import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";
import enumsContent from "../../enums.content";
import navigationContent from "../../navigation.content";
import checklistContent from "../checklist.content";

export default {
  key: "ChecklistSheet",
  content: {
    title: navigationContent.content.tasks,
    close: t({ de: "Schließen", en: "Close" }),
    applyTemplate: t({ de: "Checkliste: Vorlage übernehmen", en: "Checklist: apply template" }),
    progress: insert(
      t({ de: "{{done}} von {{total}} erledigt", en: "{{done}} of {{total}} done" }),
    ),
    overdue: insert(t({ de: "{{count}} überfällig", en: "{{count}} overdue" })),
    editList: t({ de: "Liste bearbeiten", en: "Edit list" }),
    newTask: t({ de: "Neue Aufgabe", en: "New task" }),
    newTaskPlaceholder: t({ de: "Aufgabe hinzufügen …", en: "Add a task …" }),
    due: checklistContent.content.dueField,
    add: commonContent.content.add,
    phase: enumsContent.content.checklistPhase,
    quickDue: enumsContent.content.checklistQuickDue,
  },
} satisfies Dictionary;
