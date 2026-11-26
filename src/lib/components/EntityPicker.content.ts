import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../common.content";

export default {
  key: "EntityPicker",
  content: {
    close: commonContent.content.close,
    clear: t({ de: "Auswahl entfernen", en: "Clear selection" }),
  },
} satisfies Dictionary;
