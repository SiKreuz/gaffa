import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import enumsContent from "../../enums.content";

export default {
  key: "StatusFilter",
  content: {
    status: commonContent.content.status,
    all: t({ de: "Alle", en: "All" }),
    gigStatus: enumsContent.content.gigStatus,
  },
} satisfies Dictionary;
