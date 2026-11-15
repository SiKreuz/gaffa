import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";

export default {
  key: "RsvpBlock",
  content: {
    heading: t({ de: "Dabei?", en: "Are you in?" }),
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
    answerBy: insert(t({ de: "Band antwortet bis {{date}}", en: "Band answers by {{date}}" })),
    change: t({ de: "Ändern", en: "Change" }),
    changeAnswerBy: t({ de: "Antwortdatum ändern", en: "Change answer date" }),
    setAnswerBy: t({ de: "Antwortdatum setzen", en: "Set answer date" }),
    answers: t({ de: "Antworten", en: "Answers" }),
    open: t({ de: "offen", en: "open" }),
    openChoice: t({ de: "Offen", en: "Open" }),
    answeredBy: insert(t({ de: "von {{name}}", en: "by {{name}}" })),
    editAnswers: t({ de: "Antworten bearbeiten", en: "Edit answers" }),
    done: t({ de: "Fertig", en: "Done" }),
    rsvpAnswer: enumsContent.content.rsvpAnswer,
  },
} satisfies Dictionary;
