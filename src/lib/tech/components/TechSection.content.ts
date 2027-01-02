import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import enumsContent from "../../enums.content";
import techContent from "../tech.content";

export default {
  key: "TechSection",
  content: {
    title: commonContent.content.tech,
    houseEngineer: techContent.content.houseEngineer,
    soundEngineerOpen: t({ de: "Tontechnik offen", en: "Sound engineer open" }),
    reply: techContent.content.reply,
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
    noCrew: t({
      de: "Noch niemand in der Crew: Tipp einen Namen ein, um die Tontechnik ohne Konto anzulegen.",
      en: "Nobody in the crew yet: type a name to add your sound engineer without an account.",
    }),
    askOthers: insert(
      t({
        de: "Nimm {{names}} raus, dann werden die anderen wieder gefragt.",
        en: "Remove {{names}} to ask the others again.",
      }),
    ),
    riderSent: t({ de: "Techrider verschickt", en: "Tech rider sent" }),
    techNotes: t({ de: "Technik-Notizen", en: "Tech notes" }),
    techNotesPlaceholder: t({
      de: "Monitoring, Strom, Licht …",
      en: "Monitoring, power, lights …",
    }),
  },
} satisfies Dictionary;
