import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

export default {
  key: "TasksPage",
  content: {
    title: navigationContent.content.tasks,
    subtitle: t({
      de: "Offene Aufgaben aller bestätigten Gigs",
      en: "Open tasks of all confirmed gigs",
    }),
  },
} satisfies Dictionary;
