import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../../lib/common.content";
import enumsContent from "../../../lib/enums.content";

export default {
  key: "NewGigPage",
  content: {
    title: t({ de: "Neuer Gig · GigOrga", en: "New gig · GigOrga" }),
    heading: t({ de: "Neuer Gig", en: "New gig" }),
    when: t({ de: "Wann?", en: "When?" }),
    where: t({ de: "Wo?", en: "Where?" }),
    newVenue: t({
      de: "Neue Venue – Adresse kannst du später ergänzen.",
      en: "New venue – you can add the address later.",
    }),
    venue: t({ de: "Venue", en: "Venue" }),
    name: t({ de: "Name", en: "Name" }),
    nameHint: t({
      de: "Optional – sonst wird der Venue-Name verwendet.",
      en: "Optional – the venue name is used otherwise.",
    }),
    namePlaceholder: t({ de: "z. B. Release-Show", en: "e.g. release show" }),
    status: t({ de: "Status", en: "Status" }),
    gigStatus: enumsContent.content.gigStatus,
    cancel: commonContent.content.cancel,
    create: t({ de: "Gig anlegen", en: "Create gig" }),
  },
} satisfies Dictionary;
