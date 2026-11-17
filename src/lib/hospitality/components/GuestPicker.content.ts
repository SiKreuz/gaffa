import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "GuestPicker",
  content: {
    label: t({ de: "Wer schläft hier?", en: "Who sleeps here?" }),
    unplaced: t({ de: "noch ohne Platz", en: "no place yet" }),
    nobody: t({
      de: "Noch hat niemand für den Gig zugesagt.",
      en: "Nobody has said yes to the gig yet.",
    }),
  },
} satisfies Dictionary;
