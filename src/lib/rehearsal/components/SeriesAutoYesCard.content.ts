import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import rehearsalContent from "../rehearsal.content";

export default {
  key: "SeriesAutoYesCard",
  content: {
    title: t({ de: "Meine Serien", en: "My series" }),
    description: t({
      de: "Mit „Immer zusagen“ bekommt jeder neue Termin automatisch dein Ja. Einzelne Termine kannst du trotzdem absagen.",
      en: "With “Always yes” every new date gets your yes automatically. You can still decline single dates.",
    }),
    every: rehearsalContent.content.every,
    alwaysYes: t({ de: "Immer zusagen", en: "Always yes" }),
    switchFor: insert(t({ de: "Immer zusagen: {{series}}", en: "Always yes: {{series}}" })),
  },
} satisfies Dictionary;
