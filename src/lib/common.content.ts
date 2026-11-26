import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "common",
  content: {
    save: t({ de: "Speichern", en: "Save" }),
    saved: t({ de: "Gespeichert", en: "Saved" }),
    cancel: t({ de: "Abbrechen", en: "Cancel" }),
    close: t({ de: "Schließen", en: "Close" }),
    edit: t({ de: "Bearbeiten", en: "Edit" }),
    create: t({ de: "Anlegen", en: "Create" }),
    add: t({ de: "Hinzufügen", en: "Add" }),
    remove: t({ de: "Entfernen", en: "Remove" }),
    delete: t({ de: "Löschen", en: "Delete" }),
    name: t({ de: "Name", en: "Name" }),
    notes: t({ de: "Notizen", en: "Notes" }),
    note: t({ de: "Notiz", en: "Note" }),
    status: t({ de: "Status", en: "Status" }),
    type: t({ de: "Art", en: "Type" }),
    phone: t({ de: "Telefon", en: "Phone" }),
    website: t({ de: "Website", en: "Website" }),
    checklist: t({ de: "Checkliste", en: "Checklist" }),
    accommodation: t({ de: "Übernachtung", en: "Accommodation" }),
    setlist: t({ de: "Setlist", en: "Setlist" }),
    contacts: t({ de: "Kontakte", en: "Contacts" }),
    file: t({ de: "Datei", en: "File" }),
    files: t({ de: "Dateien", en: "Files" }),
    travel: t({ de: "Fahrt", en: "Travel" }),
    tech: t({ de: "Technik & Backline", en: "Tech & backline" }),
    deal: t({ de: "Deal & Tickets", en: "Deal & tickets" }),
    checkInput: t({ de: "Bitte Eingaben prüfen", en: "Please check your input" }),
  },
} satisfies Dictionary;
