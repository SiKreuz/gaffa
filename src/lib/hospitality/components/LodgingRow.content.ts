import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import hospitalityContent from "../hospitality.content";

export default {
  key: "LodgingRow",
  content: {
    lodgingType: hospitalityContent.content.lodgingType,
    numbered: hospitalityContent.content.numbered,
    withBreakfast: hospitalityContent.content.withBreakfast,
    promoterPays: hospitalityContent.content.promoterPays,
    arrival: insert(t({ de: "ab {{time}}", en: "from {{time}}" })),
    booking: t({ de: "Buchung", en: "Booking" }),
    contact: hospitalityContent.content.contact,
    sleepsHere: insert(t({ de: "Hier schlafen: {{names}}", en: "Sleeping here: {{names}}" })),
    placesFull: insert(
      t({ de: "{{taken}} von {{beds}} Plätzen · voll", en: "{{taken}} of {{beds}} places · full" }),
    ),
    places: insert(t({ de: "{{taken}} von {{beds}} Plätzen", en: "{{taken}} of {{beds}} places" })),
    guests: t({
      de: plural({ one: "{{count}} Person", other: "{{count}} Personen" }),
      en: plural({ one: "{{count}} person", other: "{{count}} people" }),
    }),
  },
} satisfies Dictionary;
