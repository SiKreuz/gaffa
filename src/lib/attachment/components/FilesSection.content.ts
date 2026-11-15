import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "FilesSection",
  content: {
    title: t({ de: "Dateien", en: "Files" }),
    count: t({
      de: plural({ one: "{{count}} Datei", other: "{{count}} Dateien" }),
      en: plural({ one: "{{count}} file", other: "{{count}} files" }),
    }),
    empty: t({ de: "Noch keine Dateien für diesen Gig.", en: "No files for this gig yet." }),
  },
} satisfies Dictionary;
