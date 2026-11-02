import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "common",
  content: {
    save: t({ de: "Speichern", en: "Save" }),
    saved: t({ de: "Gespeichert", en: "Saved" }),
    cancel: t({ de: "Abbrechen", en: "Cancel" }),
    edit: t({ de: "Bearbeiten", en: "Edit" }),
    add: t({ de: "Hinzufügen", en: "Add" }),
    remove: t({ de: "Entfernen", en: "Remove" }),
    delete: t({ de: "Löschen", en: "Delete" }),
    checkInput: t({ de: "Bitte Eingaben prüfen", en: "Please check your input" }),
  },
} satisfies Dictionary;
