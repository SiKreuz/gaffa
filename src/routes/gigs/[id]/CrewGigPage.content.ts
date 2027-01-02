import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import gigContent from "#lib/gig/gig.content.js";
import navigationContent from "#lib/navigation.content.js";

export default {
  key: "CrewGigPage",
  content: {
    breadcrumbs: t({ de: "Brotkrumen", en: "Breadcrumbs" }),
    atFestival: gigContent.content.atFestival,
    bandUndecided: gigContent.content.bandUndecided,
    gigs: navigationContent.content.gigs,
  },
} satisfies Dictionary;
