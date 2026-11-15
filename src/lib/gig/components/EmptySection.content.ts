import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";

export default {
  key: "EmptySection",
  content: {
    empty: t({ de: "noch nichts", en: "nothing yet" }),
    add: commonContent.content.add,
    addTitle: insert(t({ de: "{{title}} hinzufügen", en: "Add {{title}}" })),
  },
} satisfies Dictionary;
