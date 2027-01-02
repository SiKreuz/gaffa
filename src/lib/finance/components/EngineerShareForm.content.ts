import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

export default {
  key: "EngineerShareForm",
  content: {
    label: insert(t({ de: "Fester Anteil {{name}} (€)", en: "Fixed share for {{name}} (€)" })),
    hint: t({
      de: "Fester Betrag für diesen Gig statt Anteil und Mindestgage. Leer lassen für automatisch.",
      en: "A fixed amount for this gig instead of a share and the minimum. Leave empty for automatic.",
    }),
    save: commonContent.content.save,
    saved: commonContent.content.saved,
  },
} satisfies Dictionary;
