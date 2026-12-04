import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

export default {
  key: "BookingPage",
  content: {
    title: navigationContent.content.booking,
    subtitle: t({
      de: "Alle offenen Anfragen und Angebote, nach Termin gruppiert.",
      en: "Every open request and offer, grouped by date.",
    }),
    newRequest: t({ de: "Neue Anfrage", en: "New request" }),
    grouping: t({ de: "Gruppierung", en: "Grouping" }),
    byDate: t({ de: "Nach Datum", en: "By date" }),
    byVenue: t({ de: "Nach Venue / Band", en: "By venue / band" }),
    showClosed: insert(
      t({
        de: "Abgeschlossen anzeigen · {{declined}}, {{withdrawn}}",
        en: "Show closed · {{declined}}, {{withdrawn}}",
      }),
    ),
    declined: t({
      de: plural({ one: "{{count}} Absage", other: "{{count}} Absagen" }),
      en: plural({ one: "{{count}} declined", other: "{{count}} declined" }),
    }),
    withdrawn: insert(t({ de: "{{count}} zurückgezogen", en: "{{count}} withdrawn" })),
    hideClosed: t({ de: "Abgeschlossen ausblenden", en: "Hide closed" }),
    closed: t({ de: "Abgeschlossen", en: "Closed" }),
  },
} satisfies Dictionary;
