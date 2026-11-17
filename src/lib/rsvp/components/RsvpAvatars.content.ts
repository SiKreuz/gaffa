import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import rsvpSummaryContent from "./RsvpSummary.content";

export default {
  key: "RsvpAvatars",
  content: {
    showAnswers: insert(t({ de: "Antworten zeigen: {{count}}", en: "Show answers: {{count}}" })),
    close: t({ de: "Schließen", en: "Close" }),
    inCount: rsvpSummaryContent.content.inCount,
    answers: rsvpSummaryContent.content.answers,
    open: rsvpSummaryContent.content.open,
    answeredBy: rsvpSummaryContent.content.answeredBy,
    rsvpAnswer: rsvpSummaryContent.content.rsvpAnswer,
  },
} satisfies Dictionary;
