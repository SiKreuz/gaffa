import type { Dictionary } from "intlayer";

import checklistContent from "../checklist.content";

export default {
  key: "ChecklistEditor",
  content: {
    task: checklistContent.content.task,
    removeTask: checklistContent.content.removeTask,
  },
} satisfies Dictionary;
