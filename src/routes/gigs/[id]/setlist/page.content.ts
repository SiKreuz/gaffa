import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import gigContent from "../../../../lib/gig/gig.content";

export default {
  key: "SetlistPage",
  content: {
    title: insert(t({ de: "Setlist {{title}} · GigOrga", en: "Setlist {{title}} · GigOrga" })),
    print: gigContent.content.print,
    noSetlist: t({
      de: "Für diesen Gig gibt es noch keine Setlist.",
      en: "There is no setlist for this gig yet.",
    }),
    createSetlist: t({ de: "Setlist anlegen", en: "Create setlist" }),
  },
} satisfies Dictionary;
