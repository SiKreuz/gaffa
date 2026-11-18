import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

export default {
  key: "CrewGigPage",
  content: {
    breadcrumbs: t({ de: "Brotkrumen", en: "Breadcrumbs" }),
    gigs: navigationContent.content.gigs,
  },
} satisfies Dictionary;
