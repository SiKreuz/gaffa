import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

export default {
  key: "FestivalFields",
  content: {
    name: commonContent.content.name,
    startDate: t({ de: "Erster Tag", en: "First day" }),
    endDate: t({ de: "Letzter Tag", en: "Last day" }),
    venue: t({ de: "Gelände (Venue)", en: "Site (venue)" }),
    venueHint: t({
      de: "Optional. Gigs auf dem Festival übernehmen Adresse und Route.",
      en: "Optional. Gigs at the festival take its address and route.",
    }),
    link: t({ de: "Website", en: "Website" }),
    notes: commonContent.content.notes,
  },
} satisfies Dictionary;
