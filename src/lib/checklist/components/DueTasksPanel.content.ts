import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "DueTasksPanel",
  content: {
    title: t({ de: "Zu erledigen", en: "To do" }),
    overdue: insert(t({ de: "{{count}} überfällig", en: "{{count}} overdue" })),
    soon: insert(
      t({ de: "{{count}} in den nächsten 7 Tagen", en: "{{count}} in the next 7 days" }),
    ),
    nothingDue: t({
      de: "Nichts fällig in den nächsten 7 Tagen.",
      en: "Nothing due in the next 7 days.",
    }),
    later: t({
      de: plural({
        one: "{{count}} weitere Aufgabe später fällig",
        other: "{{count}} weitere Aufgaben später fällig",
      }),
      en: plural({
        one: "{{count}} more task due later",
        other: "{{count}} more tasks due later",
      }),
    }),
  },
} satisfies Dictionary;
