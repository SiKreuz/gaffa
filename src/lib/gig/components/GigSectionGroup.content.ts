import type { Dictionary } from "intlayer";

import gigContent from "../gig.content";

export default {
  key: "GigSectionGroup",
  content: { groups: gigContent.content.sectionGroups },
} satisfies Dictionary;
