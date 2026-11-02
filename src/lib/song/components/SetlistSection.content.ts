import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import songContent from "../song.content";

export default {
  key: "SetlistSection",
  content: {
    title: t({ de: "Setlist", en: "Setlist" }),
    total: t({ de: "Gesamt", en: "Total" }),
    slot: t({ de: "Slot", en: "Slot" }),
    overSlot: t({ de: "über dem Slot", en: "over the slot" }),
    print: t({ de: "Drucken", en: "Print" }),
    noSongs: songContent.content.noSongs,
    createSongs: t({ de: "Songs anlegen", en: "Add songs" }),
    addSong: songContent.content.addSong,
    song: t({ de: "Song", en: "Song" }),
  },
} satisfies Dictionary;
