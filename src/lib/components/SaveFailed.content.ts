import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "SaveFailed",
  content: {
    notSaved: t({
      de: "Nicht gespeichert. Bitte noch mal versuchen.",
      en: "Not saved. Please try again.",
    }),
  },
} satisfies Dictionary;
