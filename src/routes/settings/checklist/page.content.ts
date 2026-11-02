import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import navigationContent from "#lib/navigation.content.js";

export default {
  key: "SettingsChecklistPage",
  content: {
    pageTitle: t({ de: "Checklisten-Vorlage · GigOrga", en: "Checklist template · GigOrga" }),
    breadcrumbs: t({ de: "Brotkrumen", en: "Breadcrumbs" }),
    settings: navigationContent.content.settings,
    checklist: commonContent.content.checklist,
    title: t({ de: "Checklisten-Vorlage", en: "Checklist template" }),
    intro: t({
      de: "Jeder neue Gig bekommt diese Aufgaben. Termine zählen vom Gig-Datum aus und wandern mit, wenn sich der Gig verschiebt. Bestehende Gigs bleiben, wie sie sind.",
      en: "Every new gig gets these tasks. Due dates count from the gig date and move along when the gig moves. Existing gigs stay as they are.",
    }),
    templateTasks: t({ de: "Aufgaben der Vorlage", en: "Template tasks" }),
  },
} satisfies Dictionary;
