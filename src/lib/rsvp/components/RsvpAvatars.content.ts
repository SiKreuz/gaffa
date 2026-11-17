import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";

export default {
  key: "RsvpAvatars",
  content: {
    showAnswers: insert(t({ de: "Antworten zeigen: {{count}}", en: "Show answers: {{count}}" })),
    close: t({ de: "Schließen", en: "Close" }),
    inCount: insert(t({ de: "{{yes}} von {{total}} zugesagt", en: "{{yes}} of {{total}} in" })),
    answers: t({ de: "Antworten", en: "Answers" }),
    open: t({ de: "offen", en: "open" }),
    answeredBy: insert(t({ de: "von {{name}}", en: "by {{name}}" })),
    rsvpAnswer: enumsContent.content.rsvpAnswer,
  },
} satisfies Dictionary;
