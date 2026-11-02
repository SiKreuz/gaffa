import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "ErrorPage",
  content: {
    notFound: t({ de: "Nicht gefunden", en: "Not found" }),
    failed: t({ de: "Da ist etwas schiefgelaufen", en: "Something went wrong" }),
    back: t({ de: "Zurück zur Übersicht", en: "Back to the overview" }),
  },
} satisfies Dictionary;
