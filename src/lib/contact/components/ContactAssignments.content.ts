import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "ContactAssignments",
  content: {
    title: t({ de: "Zugeordnet zu", en: "Assigned to" }),
    hint: t({
      de: "Entfernen löst nur die Zuordnung. Der Kontakt bleibt.",
      en: "Removing only drops the assignment. The contact stays.",
    }),
    empty: t({
      de: "Noch keiner Venue, Band oder keinem Festival zugeordnet.",
      en: "Not assigned to a venue, band or festival yet.",
    }),
    kind: {
      venue: t({ de: "Venue", en: "Venue" }),
      act: t({ de: "Band", en: "Band" }),
      festival: t({ de: "Festival", en: "Festival" }),
    },
    kindLabel: t({ de: "Art", en: "Kind" }),
    pickVenue: t({ de: "Venue wählen", en: "Choose a venue" }),
    pickAct: t({ de: "Band wählen", en: "Choose a band" }),
    pickFestival: t({ de: "Festival wählen", en: "Choose a festival" }),
    assign: t({ de: "Zuordnen", en: "Assign" }),
    remove: insert(t({ de: "Zuordnung zu {{name}} entfernen", en: "Remove from {{name}}" })),
  },
} satisfies Dictionary;
