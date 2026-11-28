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
      de: "Noch keiner Venue oder Band zugeordnet.",
      en: "Not assigned to a venue or band yet.",
    }),
    kind: {
      venue: t({ de: "Venue", en: "Venue" }),
      act: t({ de: "Band", en: "Band" }),
    },
    kindLabel: t({ de: "Art", en: "Kind" }),
    pickVenue: t({ de: "Venue wählen", en: "Choose a venue" }),
    pickAct: t({ de: "Band wählen", en: "Choose a band" }),
    assign: t({ de: "Zuordnen", en: "Assign" }),
    remove: insert(t({ de: "Zuordnung zu {{name}} entfernen", en: "Remove from {{name}}" })),
  },
} satisfies Dictionary;
