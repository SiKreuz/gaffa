import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";

export default {
  key: "NewGigForm",
  content: {
    deal: t({ de: "Deal", en: "Deal" }),
    cancel: commonContent.content.cancel,
    createRequests: t({
      de: plural({ one: "Anfrage anlegen", other: "{{count}} Anfragen anlegen" }),
      en: plural({ one: "Create request", other: "Create {{count}} requests" }),
    }),
    createOffers: t({
      de: plural({ one: "Angebot anlegen", other: "{{count}} Angebote anlegen" }),
      en: plural({ one: "Create offer", other: "Create {{count}} offers" }),
    }),
    create: t({ de: "Gig anlegen", en: "Create gig" }),
  },
} satisfies Dictionary;
