import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import enumsContent from "../../enums.content";
import gigContent from "../gig.content";

export default {
  key: "GigList",
  content: {
    stops: t({
      de: plural({ one: "{{count}} Stop", other: "{{count}} Stops" }),
      en: plural({ one: "{{count}} stop", other: "{{count}} stops" }),
    }),
    gigCount: t({
      de: plural({ one: "{{count}} Gig", other: "{{count}} Gigs" }),
      en: plural({ one: "{{count}} gig", other: "{{count}} gigs" }),
    }),
    totalKm: insert(t({ de: "{{km}} km gesamt", en: "{{km}} km total" })),
    date: t({ de: "Datum", en: "Date" }),
    gig: t({ de: "Gig", en: "Gig" }),
    status: commonContent.content.status,
    getin: enumsContent.content.timetableKind.getin,
    distance: gigContent.content.distance,
    net: gigContent.content.net,
  },
} satisfies Dictionary;
