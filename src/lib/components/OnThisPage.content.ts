import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "OnThisPage",
  content: {
    onThisPage: t({ de: "Auf dieser Seite", en: "On this page" }),
    empty: t({ de: "noch leer", en: "still empty" }),
  },
} satisfies Dictionary;
