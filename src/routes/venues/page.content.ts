import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../lib/common.content";
import venueContent from "../../lib/venue/venue.content";

export default {
  key: "VenuesPage",
  content: {
    title: t({ de: "Venues", en: "Venues" }),
    newVenue: t({ de: "Neue Venue", en: "New venue" }),
    capacity: insert(t({ de: "{{capacity}} Pers.", en: "{{capacity}} people" })),
    empty: t({ de: "Noch keine Venues angelegt.", en: "No venues yet." }),
    cancel: commonContent.content.cancel,
    create: venueContent.content.create,
  },
} satisfies Dictionary;
