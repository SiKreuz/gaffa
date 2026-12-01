import type { Dictionary } from "intlayer";

import gigContent from "../gig.content";

export default {
  key: "EntityGigList",
  content: {
    venueOpen: gigContent.content.venueOpen,
  },
} satisfies Dictionary;
