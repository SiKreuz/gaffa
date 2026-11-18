import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import enumsContent from "../../enums.content";

export default {
  key: "TechSection",
  content: {
    title: commonContent.content.tech,
    unassigned: t({ de: "– offen –", en: "– open –" }),
    houseEngineer: t({ de: "Haustechniker", en: "House engineer" }),
    soundEngineerOpen: t({ de: "Tontechnik offen", en: "Sound engineer open" }),
    backlineProvider: enumsContent.content.backlineProvider,
    techRider: t({ de: "Techrider", en: "Tech rider" }),
    sent: t({ de: "verschickt", en: "sent" }),
    open: t({ de: "offen", en: "open" }),
    addItem: t({ de: "Position hinzufügen", en: "Add item" }),
    item: t({ de: "Bezeichnung", en: "Item" }),
    itemPlaceholder: t({ de: "z. B. Drumset", en: "e.g. drum kit" }),
    provider: t({ de: "Wer stellt", en: "Provided by" }),
    note: commonContent.content.note,
    notePlaceholder: t({ de: "Notiz (z. B. ohne Becken)", en: "Note (e.g. without cymbals)" }),
    soundEngineer: t({ de: "Tontechnik (FOH)", en: "Sound engineer (FOH)" }),
    crew: t({ de: "Crew", en: "Crew" }),
    noCrew: t({
      de: "Tontechnik wählst du hier, sobald jemand unter Mitglieder die Rolle Crew hat.",
      en: "Pick your sound engineer here once someone has the Crew role under Members.",
    }),
    riderSent: t({ de: "Techrider verschickt", en: "Tech rider sent" }),
    techNotes: t({ de: "Technik-Notizen", en: "Tech notes" }),
    techNotesPlaceholder: t({
      de: "Monitoring, Strom, Licht …",
      en: "Monitoring, power, lights …",
    }),
  },
} satisfies Dictionary;
