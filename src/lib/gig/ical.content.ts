import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../enums.content";

export default {
  key: "ical",
  content: {
    tentative: insert(t({ de: "Option: {{title}}", en: "Option: {{title}}" })),
    cancelled: insert(t({ de: "Abgesagt: {{title}}", en: "Cancelled: {{title}}" })),
    status: insert(t({ de: "Status: {{status}}", en: "Status: {{status}}" })),
    tour: insert(
      t({
        de: "Tour: {{name}} ({{position}}/{{count}})",
        en: "Tour: {{name}} ({{position}}/{{count}})",
      }),
    ),
    whoIsIn: t({ de: "Dabei?", en: "Who's in?" }),
    gigStatus: enumsContent.content.gigStatus,
    timetableKind: enumsContent.content.timetableKind,
  },
} satisfies Dictionary;
