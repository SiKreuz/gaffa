import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "GigPager",
  content: {
    label: t({ de: "Andere Gigs", en: "Other gigs" }),
    previous: t({ de: "Vorheriger Gig", en: "Previous gig" }),
    next: t({ de: "Nächster Gig", en: "Next gig" }),
  },
} satisfies Dictionary;
