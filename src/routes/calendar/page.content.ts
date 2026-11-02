import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

export default {
  key: "CalendarPage",
  content: {
    title: t({ de: "Kalender-Abo", en: "Calendar subscription" }),
    back: navigationContent.content.gigs,
    intro: t({
      de: "Deine Gigs automatisch in deinem Kalender – mit Venue, Adresse und Zeitplan. Enthält nur Gigs, für die du zugesagt hast. Änderungen kommen beim nächsten Abgleich an.",
      en: "Your gigs in your calendar automatically – with venue, address and schedule. Only includes gigs you said yes to. Changes arrive with the next sync.",
    }),
  },
} satisfies Dictionary;
