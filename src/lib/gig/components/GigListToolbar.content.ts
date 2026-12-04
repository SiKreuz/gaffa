import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "GigListToolbar",
  content: {
    timeframe: t({ de: "Zeitraum", en: "Timeframe" }),
    upcoming: t({ de: "Kommend", en: "Upcoming" }),
    past: t({ de: "Vergangen", en: "Past" }),
    jumpTo: t({ de: "Springen zu", en: "Jump to" }),
  },
} satisfies Dictionary;
