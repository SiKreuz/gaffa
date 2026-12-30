import type { Dictionary } from "intlayer";

import gigContent from "../gig.content";

export default {
  key: "GigNote",
  content: {
    notes: gigContent.content.notes,
  },
} satisfies Dictionary;
