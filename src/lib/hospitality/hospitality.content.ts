import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import enumsContent from "../enums.content";

export default {
  key: "hospitality",
  content: {
    notes: commonContent.content.notes,
    lodgingType: enumsContent.content.lodgingType,
    numbered: insert(t({ de: "Schlafplatz {{number}}", en: "Sleeping spot {{number}}" })),
    contact: t({ de: "Kontakt vor Ort", en: "Contact on site" }),
    notNeeded: t({ de: "Nicht nötig", en: "Not needed" }),
    unplaced: t({ de: "noch ohne Platz", en: "no place yet" }),
    nobodyComing: t({
      de: "Noch hat niemand für den Gig zugesagt.",
      en: "Nobody has said yes to the gig yet.",
    }),
    withBreakfast: t({ de: "mit Frühstück", en: "with breakfast" }),
    promoterPays: t({ de: "zahlt Veranstalter", en: "paid by the promoter" }),
  },
} satisfies Dictionary;
