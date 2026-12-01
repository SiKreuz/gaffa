import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "UnsavedChangesGuard",
  content: {
    title: t({ de: "Änderungen verwerfen?", en: "Discard changes?" }),
    body: t({
      de: "Was du hier geändert hast, ist noch nicht gespeichert.",
      en: "What you changed here isn't saved yet.",
    }),
    keepEditing: t({ de: "Weiter bearbeiten", en: "Keep editing" }),
    discard: t({ de: "Verwerfen", en: "Discard" }),
  },
} satisfies Dictionary;
