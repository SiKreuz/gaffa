import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "song",
  content: {
    noSongs: t({ de: "Noch keine Songs angelegt.", en: "No songs yet." }),
    addSong: t({ de: "Song hinzufügen", en: "Add song" }),
    search: t({ de: "Songs durchsuchen", en: "Search songs" }),
    searchPlaceholder: t({ de: "Song suchen …", en: "Search songs …" }),
  },
} satisfies Dictionary;
