import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import hospitalityContent from "../hospitality.content";

export default {
  key: "GuestAssign",
  content: {
    assign: insert(t({ de: "Wer schläft in {{spot}}?", en: "Who sleeps at {{spot}}?" })),
    unplaced: hospitalityContent.content.unplaced,
    nobody: hospitalityContent.content.nobodyComing,
  },
} satisfies Dictionary;
