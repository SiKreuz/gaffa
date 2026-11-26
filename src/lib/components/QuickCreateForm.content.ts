import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../common.content";

export default {
  key: "QuickCreateForm",
  content: {
    name: commonContent.content.name,
    cancel: commonContent.content.cancel,
    create: commonContent.content.create,
    failed: t({
      de: "Konnte nicht angelegt werden. Bitte versuch es noch einmal.",
      en: "Couldn't create it. Please try again.",
    }),
  },
} satisfies Dictionary;
