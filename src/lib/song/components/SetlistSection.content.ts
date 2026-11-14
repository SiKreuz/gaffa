import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import songContent from "../song.content";

export default {
  key: "SetlistSection",
  content: {
    title: commonContent.content.setlist,
    total: t({ de: "Gesamt", en: "Total" }),
    slot: t({ de: "Slot", en: "Slot" }),
    overSlot: t({ de: "über dem Slot", en: "over the slot" }),
    print: t({ de: "Drucken", en: "Print" }),
    noSongs: songContent.content.noSongs,
    createSongs: t({ de: "Songs anlegen", en: "Add songs" }),
    addSong: songContent.content.addSong,
    song: t({ de: "Song", en: "Song" }),
    transition: t({ de: "Übergang", en: "Transition" }),
    addTransition: t({ de: "Übergang hinzufügen", en: "Add transition" }),
    transitionPlaceholder: t({
      de: "Übergang zum nächsten Song",
      en: "Transition to the next song",
    }),
    copyFrom: t({ de: "Kopieren von", en: "Copy from" }),
    pickGig: t({ de: "Gig auswählen …", en: "Choose a gig …" }),
    songCount: t({
      de: plural({ one: "{{count}} Song", other: "{{count}} Songs" }),
      en: plural({ one: "{{count}} song", other: "{{count}} songs" }),
    }),
    copy: t({ de: "Übernehmen", en: "Copy" }),
    replaceTitle: t({ de: "Setlist ersetzen?", en: "Replace the setlist?" }),
    replaceText: insert(
      t({
        de: "Die Einträge im Editor werden durch die Setlist von „{{gig}}“ ersetzt. Gespeichert wird erst mit „Speichern“.",
        en: "The entries in the editor will be replaced by the setlist of “{{gig}}”. Nothing is stored until you save.",
      }),
    ),
    replace: t({ de: "Ersetzen", en: "Replace" }),
    cancel: commonContent.content.cancel,
  },
} satisfies Dictionary;
