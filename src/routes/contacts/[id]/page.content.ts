import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

export default {
  key: "ContactPage",
  content: {
    back: navigationContent.content.contacts,
    gigs: t({ de: "Gigs & Anfragen", en: "Gigs & requests" }),
  },
} satisfies Dictionary;
