import type { Dictionary } from "intlayer";

import commonContent from "../common.content";

export default {
  key: "SectionForm",
  content: {
    save: commonContent.content.save,
    saved: commonContent.content.saved,
    cancel: commonContent.content.cancel,
    checkInput: commonContent.content.checkInput,
  },
} satisfies Dictionary;
