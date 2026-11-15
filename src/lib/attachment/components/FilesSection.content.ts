import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

export default {
  key: "FilesSection",
  content: {
    title: commonContent.content.files,
    count: t({
      de: plural({ one: "{{count}} Datei", other: "{{count}} Dateien" }),
      en: plural({ one: "{{count}} file", other: "{{count}} files" }),
    }),
    empty: t({ de: "Noch keine Dateien.", en: "No files yet." }),
    own: t({ de: "Für diesen Gig", en: "For this gig" }),
    always: t({ de: "Immer dabei", en: "Always included" }),
    venueSource: t({ de: "Venue →", en: "Venue →" }),
    bandSource: t({ de: "Band-Dokument →", en: "Band document →" }),
    versionOf: insert(t({ de: "Version vom {{date}}", en: "Version of {{date}}" })),
  },
} satisfies Dictionary;
