import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

import commonContent from "../../lib/common.content";

export default {
  key: "VenuesPage",
  content: {
    title: navigationContent.content.venues,
    newVenue: t({ de: "Neue Venue", en: "New venue" }),
    capacity: insert(t({ de: "{{capacity}} Pers.", en: "{{capacity}} people" })),
    empty: t({ de: "Noch keine Venues angelegt.", en: "No venues yet." }),
    cancel: commonContent.content.cancel,
    create: commonContent.content.create,
  },
} satisfies Dictionary;
