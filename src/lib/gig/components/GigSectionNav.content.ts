import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import gigContent from "../gig.content";

export default {
  key: "GigSectionNav",
  content: {
    onThisPage: t({ de: "Auf dieser Seite", en: "On this page" }),
    groupsLabel: t({ de: "Bereiche", en: "Sections" }),
    empty: t({ de: "noch leer", en: "still empty" }),
    groups: gigContent.content.sectionGroups,
    sections: gigContent.content.sections,
  },
} satisfies Dictionary;
