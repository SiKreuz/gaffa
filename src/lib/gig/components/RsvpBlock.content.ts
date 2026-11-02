import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";

export default {
  key: "RsvpBlock",
  content: {
    heading: t({ de: "Dabei?", en: "Are you in?" }),
    inCount: insert(t({ de: "{{yes}} von {{total}} dabei", en: "{{yes}} of {{total}} in" })),
    answers: t({ de: "Antworten", en: "Answers" }),
    open: t({ de: "offen", en: "open" }),
    rsvpAnswer: enumsContent.content.rsvpAnswer,
  },
} satisfies Dictionary;
