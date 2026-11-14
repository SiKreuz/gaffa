import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

export default {
  key: "CalendarPage",
  content: {
    title: t({ de: "Kalender-Abo", en: "Calendar subscription" }),
    back: navigationContent.content.gigs,
    intro: t({
      de: "Deine Gigs und Proben automatisch in deinem Kalender – mit Ort, Adresse und Zeitplan. Enthält Gigs und Proben, für die du zugesagt hast. Änderungen kommen beim nächsten Abgleich an.",
      en: "Your gigs and rehearsals in your calendar automatically – with place, address and schedule. Includes gigs and rehearsals you said yes to. Changes arrive with the next sync.",
    }),
  },
} satisfies Dictionary;
