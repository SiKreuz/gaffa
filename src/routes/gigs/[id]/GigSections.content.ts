import type { Dictionary } from "intlayer";

import gigContent from "#lib/gig/gig.content.js";

export default {
  key: "GigSections",
  content: { sections: gigContent.content.sections },
} satisfies Dictionary;
