import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "RequestBanner",
  content: {
    overdue: insert(
      t({
        de: "Die Antwort war bis {{date}} fällig.",
        en: "The answer was due by {{date}}.",
      }),
    ),
    undecided: t({
      de: "Der Gig-Tag ist vorbei, ohne Entscheidung.",
      en: "The gig day has passed without a decision.",
    }),
    moveDate: t({ de: "Datum verschieben", en: "Move the date" }),
    fileAsDeclined: t({ de: "Als abgelehnt ablegen", en: "File as declined" }),
  },
} satisfies Dictionary;
