import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "SearchHints",
  content: {
    pastMatches: t({
      de: plural({ one: "{{count}} vergangener Treffer", other: "{{count}} vergangene Treffer" }),
      en: plural({ one: "{{count}} past match", other: "{{count}} past matches" }),
    }),
    upcomingMatches: t({
      de: plural({ one: "{{count}} kommender Treffer", other: "{{count}} kommende Treffer" }),
      en: plural({ one: "{{count}} upcoming match", other: "{{count}} upcoming matches" }),
    }),
    showPast: t({ de: "Vergangen zeigen", en: "Show past" }),
    showUpcoming: t({ de: "Kommend zeigen", en: "Show upcoming" }),
    otherStatusMatches: t({
      de: plural({
        one: "{{count}} weiterer Treffer mit anderem Status",
        other: "{{count}} weitere Treffer mit anderem Status",
      }),
      en: plural({
        one: "{{count}} more match with another status",
        other: "{{count}} more matches with other statuses",
      }),
    }),
    searchAllStatuses: t({ de: "In allen Status suchen", en: "Search all statuses" }),
  },
} satisfies Dictionary;
