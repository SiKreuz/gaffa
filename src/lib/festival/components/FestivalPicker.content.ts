import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "FestivalPicker",
  content: {
    placeholder: t({ de: "Festival wählen …", en: "Choose a festival …" }),
    search: t({ de: "Festival suchen …", en: "Search festivals …" }),
    empty: t({ de: "Kein Festival gefunden.", en: "No festival found." }),
    title: t({ de: "Festival wählen", en: "Choose a festival" }),
    createLabel: insert(
      t({
        de: "„{{query}}“ als neues Festival anlegen",
        en: "Create “{{query}}” as a new festival",
      }),
    ),
    createTitle: t({ de: "Neues Festival", en: "New festival" }),
    createHint: t({
      de: "Ein Eintrag pro Jahr. Das Jahr kommt aus dem ersten Tag.",
      en: "One entry per year. The year comes from the first day.",
    }),
    startDate: t({ de: "Erster Tag", en: "First day" }),
    endDate: t({ de: "Letzter Tag", en: "Last day" }),
  },
} satisfies Dictionary;
