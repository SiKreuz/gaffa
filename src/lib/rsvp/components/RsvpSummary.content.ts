import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";

export default {
  key: "RsvpSummary",
  content: {
    inCount: insert(t({ de: "{{yes}} von {{total}} zugesagt", en: "{{yes}} of {{total}} in" })),
    declined: t({
      de: plural({ one: "{{names}} sagt ab", other: "{{names}} sagen ab" }),
      en: plural({ one: "{{names}} can't make it", other: "{{names}} can't make it" }),
    }),
    pending: t({
      de: plural({
        one: "{{names}} hat noch nicht geantwortet",
        other: "{{names}} haben noch nicht geantwortet",
      }),
      en: plural({
        one: "{{names}} hasn't answered yet",
        other: "{{names}} haven't answered yet",
      }),
    }),
    answers: t({ de: "Antworten", en: "Answers" }),
    open: t({ de: "offen", en: "open" }),
    answeredBy: insert(t({ de: "von {{name}}", en: "by {{name}}" })),
    rsvpAnswer: enumsContent.content.rsvpAnswer,
  },
} satisfies Dictionary;
