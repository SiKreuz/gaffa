import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import hospitalityContent from "../hospitality.content";

export default {
  key: "GuestPicker",
  content: {
    label: t({ de: "Wer schläft hier?", en: "Who sleeps here?" }),
    unplaced: hospitalityContent.content.unplaced,
    nobody: hospitalityContent.content.nobodyComing,
  },
} satisfies Dictionary;
