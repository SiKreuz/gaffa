import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

import gigContent from "../gig.content";

export default {
  key: "GigHeader",
  content: {
    readOnly: t({ de: "Nur lesen", en: "Read only" }),
    daysheet: gigContent.content.daysheet,
    editGig: t({ de: "Gig bearbeiten", en: "Edit gig" }),
    breadcrumbs: t({ de: "Brotkrumen", en: "Breadcrumbs" }),
    gigs: navigationContent.content.gigs,
  },
} satisfies Dictionary;
