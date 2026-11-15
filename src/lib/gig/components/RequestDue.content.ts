import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "RequestDue",
  content: {
    until: insert(t({ de: "bis {{date}}", en: "by {{date}}" })),
    daysLeft: t({
      de: plural({ one: "noch 1 Tag", other: "noch {{count}} Tage" }),
      en: plural({ one: "1 day left", other: "{{count}} days left" }),
    }),
    dueToday: t({ de: "heute fällig", en: "due today" }),
    overdue: t({ de: "überfällig", en: "overdue" }),
    since: insert(t({ de: "seit {{date}}", en: "since {{date}}" })),
    undecided: t({ de: "nie entschieden", en: "never decided" }),
  },
} satisfies Dictionary;
