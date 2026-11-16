import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "GigPage",
  content: {
    title: insert(t({ de: "{{title}} · Gaffa", en: "{{title}} · Gaffa" })),
  },
} satisfies Dictionary;
