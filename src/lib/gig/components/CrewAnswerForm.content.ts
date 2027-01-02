import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import techContent from "#lib/tech/tech.content.js";

export default {
  key: "CrewAnswerForm",
  content: {
    question: insert(t({ de: "Kannst du bei {{title}}?", en: "Can you do {{title}}?" })),
    yes: techContent.content.available,
    no: techContent.content.unavailable,
  },
} satisfies Dictionary;
