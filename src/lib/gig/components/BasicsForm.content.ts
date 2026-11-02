import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";
import gigContent from "../gig.content";

export default {
  key: "BasicsForm",
  content: {
    title: t({ de: "Name / Event", en: "Name / event" }),
    date: t({ de: "Datum", en: "Date" }),
    venue: t({ de: "Venue", en: "Venue" }),
    venueOpen: t({ de: "– noch offen –", en: "– still open –" }),
    status: t({ de: "Status", en: "Status" }),
    type: t({ de: "Art", en: "Type" }),
    tour: t({ de: "Tour", en: "Tour" }),
    tourHint: t({
      de: "Auf Tour fährt ihr von Gig zu Gig statt nach Hause.",
      en: "On tour you drive from gig to gig instead of home.",
    }),
    noTour: t({ de: "– keine –", en: "– none –" }),
    notes: gigContent.content.notes,
    deleteQuestion: t({ de: "Diesen Gig wirklich löschen?", en: "Really delete this gig?" }),
    deleteGig: t({ de: "Gig löschen", en: "Delete gig" }),
    gigStatus: enumsContent.content.gigStatus,
    gigType: enumsContent.content.gigType,
  },
} satisfies Dictionary;
