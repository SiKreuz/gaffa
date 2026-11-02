import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "ContactPage",
  content: {
    deleteContact: t({ de: "Kontakt löschen", en: "Delete contact" }),
    deleteConfirm: t({ de: "Kontakt löschen?", en: "Delete this contact?" }),
  },
} satisfies Dictionary;
