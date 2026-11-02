import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";

export default {
  key: "StatusFilter",
  content: {
    status: t({ de: "Status", en: "Status" }),
    all: t({ de: "Alle", en: "All" }),
    gigStatus: enumsContent.content.gigStatus,
  },
} satisfies Dictionary;
