import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../common.content";

export default {
  key: "ListEditor",
  content: {
    moveUp: t({ de: "Nach oben", en: "Move up" }),
    moveDown: t({ de: "Nach unten", en: "Move down" }),
    remove: commonContent.content.remove,
  },
} satisfies Dictionary;
