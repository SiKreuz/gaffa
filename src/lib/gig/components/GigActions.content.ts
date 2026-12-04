import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import gigContent from "../gig.content";

export default {
  key: "GigActions",
  content: {
    readOnly: t({ de: "Nur lesen", en: "Read only" }),
    daysheet: gigContent.content.daysheet,
    editGig: t({ de: "Gig bearbeiten", en: "Edit gig" }),
    more: t({ de: "Weitere Aktionen", en: "More actions" }),
    cancelGig: gigContent.content.cancelGig,
  },
} satisfies Dictionary;
