import { t } from "intlayer";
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
  },
} satisfies Dictionary;
