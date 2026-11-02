import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";
import checklistContent from "../checklist.content";

export default {
  key: "DueInput",
  content: {
    amount: t({ de: "Anzahl", en: "Amount" }),
    due: checklistContent.content.dueField,
    unit: enumsContent.content.dueUnit,
  },
} satisfies Dictionary;
