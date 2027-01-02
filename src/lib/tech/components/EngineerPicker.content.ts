import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import techContent from "../tech.content";

export default {
  key: "EngineerPicker",
  content: {
    placeholder: t({ de: "– offen –", en: "– open –" }),
    addPlaceholder: t({ de: "Noch jemanden hinzufügen", en: "Add another person" }),
    insteadPlaceholder: t({
      de: "Stattdessen jemanden auswählen",
      en: "Pick someone instead",
    }),
    picked: t({ de: "Ausgewählte Tontechnik", en: "Picked sound engineers" }),
    removePerson: insert(t({ de: "{{name}} entfernen", en: "Remove {{name}}" })),
    reply: {
      yes: techContent.content.available,
      no: techContent.content.unavailable,
      none: techContent.content.noAnswer,
    },
    search: t({ de: "Tontechnik suchen …", en: "Search sound engineers …" }),
    empty: t({ de: "Niemand gefunden.", en: "Nobody found." }),
    title: t({ de: "Tontechnik wählen", en: "Choose a sound engineer" }),
    houseEngineer: techContent.content.houseEngineer,
    createLabel: insert(
      t({ de: "„{{query}}“ als Tontechnik anlegen", en: "Add “{{query}}” as sound engineer" }),
    ),
    createTitle: t({ de: "Neue Tontechnik", en: "New sound engineer" }),
    createHint: t({
      de: "Ein Konto braucht es dafür nicht. Meldet sich die Person später an, führt ein Admin beides unter Benutzer zusammen.",
      en: "No account needed. If they sign in later, an admin merges both under Users.",
    }),
  },
} satisfies Dictionary;
