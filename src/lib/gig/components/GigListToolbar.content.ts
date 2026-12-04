import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "GigListToolbar",
  content: {
    timeframe: t({ de: "Zeitraum", en: "Timeframe" }),
    upcoming: t({ de: "Kommend", en: "Upcoming" }),
    past: t({ de: "Vergangen", en: "Past" }),
    search: t({ de: "Gigs durchsuchen", en: "Search gigs" }),
    searchPlaceholder: t({
      de: "Ort, Venue, Gig oder Tour suchen",
      en: "Search city, venue, gig or tour",
    }),
    jumpTo: t({ de: "Springen zu", en: "Jump to" }),
  },
} satisfies Dictionary;
