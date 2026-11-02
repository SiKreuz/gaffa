import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../lib/common.content";
import navigationContent from "../../lib/navigation.content";
import songContent from "../../lib/song/song.content";

export default {
  key: "SongsPage",
  content: {
    songs: navigationContent.content.songs,
    title: t({ de: "Titel", en: "Title" }),
    duration: t({ de: "Dauer (m:ss)", en: "Duration (m:ss)" }),
    note: t({ de: "Notiz", en: "Note" }),
    repertoire: t({ de: "Repertoire", en: "Repertoire" }),
    description: t({
      de: "Aus diesen Songs stellst du die Setlist pro Gig zusammen.",
      en: "You build each gig's setlist from these songs.",
    }),
    confirmDelete: insert(
      t({
        de: "Song „{{title}}“ löschen? Er verschwindet auch aus allen Setlists.",
        en: "Delete the song “{{title}}”? It also disappears from every setlist.",
      }),
    ),
    delete: commonContent.content.delete,
    noSongs: songContent.content.noSongs,
    cancel: commonContent.content.cancel,
    createSong: t({ de: "Song anlegen", en: "Create song" }),
    addSong: songContent.content.addSong,
  },
} satisfies Dictionary;
