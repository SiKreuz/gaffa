import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import gigContent from "../gig.content";

export default {
  key: "GigSectionNav",
  content: {
    groupsLabel: t({ de: "Bereiche", en: "Sections" }),
    groups: gigContent.content.sectionGroups,
    sections: gigContent.content.sections,
  },
} satisfies Dictionary;
