import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

export default {
  key: "CalendarPage",
  content: {
    title: navigationContent.content.calendar,
    subscribe: t({ de: "Abonnieren", en: "Subscribe" }),
    subscription: t({ de: "Kalender-Abo", en: "Calendar subscription" }),
    close: t({ de: "Schließen", en: "Close" }),
  },
} satisfies Dictionary;
