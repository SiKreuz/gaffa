import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

export default {
  key: "RehearsalsPage",
  content: {
    title: navigationContent.content.rehearsals,
    add: t({ de: "Probe hinzufügen", en: "Add rehearsal" }),
    upcoming: t({ de: "Kommende", en: "Upcoming" }),
    past: t({ de: "Vergangene Proben", en: "Past rehearsals" }),
    empty: t({ de: "Keine kommenden Proben", en: "No upcoming rehearsals" }),
    horizonNote: t({
      de: "Serientermine erscheinen jeweils 3 Monate im Voraus.",
      en: "Series dates appear 3 months ahead.",
    }),
    emptyHint: t({
      de: "Sobald eine Probe geplant ist, erscheint sie hier.",
      en: "Planned rehearsals show up here.",
    }),
  },
} satisfies Dictionary;
