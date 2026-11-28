import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

const { requestOutcome } = enumsContent.content;

export default {
  key: "booking",
  content: {
    fixed: insert(t({ de: "{{amount}} fix", en: "{{amount}} fixed" })),
    door: insert(t({ de: "Tür ≈ {{amount}}", en: "Door ≈ {{amount}}" })),
    estimate: insert(t({ de: "≈ {{amount}}", en: "≈ {{amount}}" })),
    requestOutcome: {
      venue: requestOutcome,
      act: {
        ...requestOutcome,
        venueDeclined: t({ de: "Band hat abgesagt", en: "Band declined" }),
      },
      festival: {
        ...requestOutcome,
        venueDeclined: t({ de: "Festival hat abgesagt", en: "Festival declined" }),
      },
    },
    infoAddress: t({ de: "Info-Adresse", en: "General address" }),
    dueToday: t({ de: "Nachfassen heute fällig", en: "Follow-up due today" }),
    dueSince: t({
      de: plural({
        one: "Nachfassen seit {{count}} Tag fällig",
        other: "Nachfassen seit {{count}} Tagen fällig",
      }),
      en: plural({
        one: "Follow-up overdue by {{count}} day",
        other: "Follow-up overdue by {{count}} days",
      }),
    }),
    stale: t({
      de: plural({
        one: "Seit {{count}} Woche keine Antwort",
        other: "Seit {{count}} Wochen keine Antwort",
      }),
      en: plural({
        one: "No answer for {{count}} week",
        other: "No answer for {{count}} weeks",
      }),
    }),
  },
} satisfies Dictionary;
