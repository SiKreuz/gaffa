import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

export default {
  key: "GigPage",
  content: {
    title: insert(t({ de: "{{title}} · GigOrga", en: "{{title}} · GigOrga" })),
    breadcrumbs: t({ de: "Brotkrumen", en: "Breadcrumbs" }),
    gigs: navigationContent.content.gigs,
  },
} satisfies Dictionary;
