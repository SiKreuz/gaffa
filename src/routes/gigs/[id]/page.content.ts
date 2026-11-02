import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "GigPage",
  content: {
    title: insert(t({ de: "{{title}} · GigOrga", en: "{{title}} · GigOrga" })),
    breadcrumbs: t({ de: "Brotkrumen", en: "Breadcrumbs" }),
    gigs: t({ de: "Gigs", en: "Gigs" }),
  },
} satisfies Dictionary;
