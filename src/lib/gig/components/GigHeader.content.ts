import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

import gigContent from "../gig.content";

export default {
  key: "GigHeader",
  content: {
    breadcrumbs: t({ de: "Brotkrumen", en: "Breadcrumbs" }),
    gigs: navigationContent.content.gigs,
    supportFor: t({ de: "Support für", en: "Supporting" }),
    atFestival: t({ de: "Festival", en: "Festival" }),
    venueOpen: gigContent.content.venueOpen,
  },
} satisfies Dictionary;
