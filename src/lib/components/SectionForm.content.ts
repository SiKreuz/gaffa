import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../common.content";

export default {
  key: "SectionForm",
  content: {
    save: commonContent.content.save,
    saved: commonContent.content.saved,
    cancel: commonContent.content.cancel,
    checkInput: commonContent.content.checkInput,
    escapeKey: t({ de: "Esc", en: "Esc" }),
    saveKey: t({ de: "Strg ↵", en: "Ctrl ↵" }),
    saveKeyMac: t({ de: "⌘ ↵", en: "⌘ ↵" }),
  },
} satisfies Dictionary;
