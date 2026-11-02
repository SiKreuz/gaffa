import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "CollapseToggle",
  content: {
    collapseTitle: insert(t({ de: "{{title}} einklappen", en: "Collapse {{title}}" })),
    expandTitle: insert(t({ de: "{{title}} ausklappen", en: "Expand {{title}}" })),
  },
} satisfies Dictionary;
